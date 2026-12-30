// RESQMESH Backend Server & Serial Bridge
// Ingests physical ESP32 Node 03 LoRa Gateway packets over USB Serial
// Serves REST API and real-time WebSocket connection to the RESQMESH frontend

import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { SerialBridge } from './serialBridge.js';
import { storage } from './storage.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

// Initialize HTTP server & WebSocket server
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Initialize Serial Bridge for physical Node 03 Gateway
const bridge = new SerialBridge({
  portName: process.env.SERIAL_PORT || 'COM8',
  baudRate: parseInt(process.env.SERIAL_BAUD_RATE || '115200', 10)
});

// Broadcast helper for WebSocket clients
function broadcast(type, data) {
  const payload = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(payload);
      } catch (err) {
        console.error('[WS] Broadcast send error:', err.message);
      }
    }
  });
}

// Wire bridge events to WebSocket broadcast
bridge.subscribe((event, data) => {
  if (event === 'emergency') {
    broadcast('EMERGENCY_RECEIVED', data);
  } else if (event === 'status') {
    broadcast('STATUS_UPDATE', data);
  } else if (event === 'log') {
    broadcast('RAW_LOG', data);
  } else if (event === 'heartbeat') {
    broadcast('HEARTBEAT_RECEIVED', data);
  }
});

// WebSocket Connection Handler
wss.on('connection', (ws, req) => {
  const clientIp = req.socket.remoteAddress;
  console.log(`[WS] Client connected from ${clientIp}`);

  // Send current gateway hardware status & emergencies upon connect
  ws.send(JSON.stringify({
    type: 'STATUS_UPDATE',
    data: bridge.getStatus()
  }));

  ws.send(JSON.stringify({
    type: 'INIT_EMERGENCIES',
    data: storage.getAll()
  }));

  ws.on('message', async (rawMsg) => {
    try {
      const message = JSON.parse(rawMsg.toString());
      if (message.type === 'PING') {
        ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
      } else if (message.type === 'CHANGE_PORT') {
        const { port, baudRate } = message.data || {};
        if (port) {
          const newStatus = await bridge.changeConfig(port, baudRate);
          broadcast('STATUS_UPDATE', newStatus);
        }
      } else if (message.type === 'RECONNECT') {
        bridge.open();
      } else if (message.type === 'DOWNLINK') {
        if (message.data && message.data.command) {
          bridge.sendDownlink(message.data.command);
        }
      }
    } catch (err) {
      console.warn('[WS] Malformed message received:', err.message);
    }
  });

  ws.on('close', () => {
    console.log(`[WS] Client disconnected (${clientIp})`);
  });
});

// --- REST API Endpoints ---

// Get current hardware gateway & backend status
app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    gateway: bridge.getStatus(),
    config: {
      serialPort: bridge.portName,
      baudRate: bridge.baudRate,
      configuredPort: process.env.SERIAL_PORT || 'COM8'
    },
    system: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }
  });
});

// List all available COM ports dynamically from host OS
app.get('/api/ports', async (req, res) => {
  try {
    const ports = await bridge.listPorts();
    res.json({
      success: true,
      activePort: bridge.portName,
      activeBaudRate: bridge.baudRate,
      ports
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Configure / Switch serial COM port dynamically
app.post('/api/config/port', async (req, res) => {
  try {
    const { port, baudRate } = req.body;
    if (!port) {
      return res.status(400).json({ success: false, error: 'Parameter "port" is required (e.g. "COM8")' });
    }
    const updatedStatus = await bridge.changeConfig(port, baudRate);
    res.json({ success: true, status: updatedStatus });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Reconnect to currently configured serial port
app.post('/api/gateway/reconnect', (req, res) => {
  try {
    bridge.open();
    res.json({ success: true, message: 'Reconnection initiated.', status: bridge.getStatus() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Disconnect serial port
app.post('/api/gateway/disconnect', async (req, res) => {
  try {
    await bridge.close();
    res.json({ success: true, message: 'Gateway serial disconnected.', status: bridge.getStatus() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Send downlink command to Node 03 (e.g. buzzer trigger)
app.post('/api/downlink', (req, res) => {
  try {
    const { command } = req.body;
    if (!command) {
      return res.status(400).json({ success: false, error: 'Parameter "command" is required.' });
    }
    bridge.sendDownlink(command);
    res.json({ success: true, message: `Downlink command queued: ${command}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Emergencies Database API
app.get('/api/emergencies', (req, res) => {
  res.json({ success: true, data: storage.getAll() });
});

app.get('/api/emergencies/:id', (req, res) => {
  const item = storage.getById(req.params.id);
  if (!item) return res.status(404).json({ success: false, error: 'Incident not found' });
  res.json({ success: true, data: item });
});

app.post('/api/emergencies/:id/acknowledge', (req, res) => {
  const updated = storage.updateEmergency(req.params.id, {
    status: 'ACKNOWLEDGED',
    acknowledgedAt: new Date().toISOString()
  });
  if (!updated) return res.status(404).json({ success: false, error: 'Incident not found' });
  broadcast('EMERGENCY_UPDATED', updated);
  res.json({ success: true, data: updated });
});

app.post('/api/emergencies/:id/resolve', (req, res) => {
  const updated = storage.updateEmergency(req.params.id, {
    status: 'RESOLVED',
    resolvedAt: new Date().toISOString()
  });
  if (!updated) return res.status(404).json({ success: false, error: 'Incident not found' });
  broadcast('EMERGENCY_UPDATED', updated);
  res.json({ success: true, data: updated });
});

app.post('/api/emergencies/:id/assign', (req, res) => {
  const { responderId, callsign } = req.body;
  const updated = storage.updateEmergency(req.params.id, {
    status: 'ASSIGNED',
    assignedResponderId: responderId,
    assignedResponderCallsign: callsign
  });
  if (!updated) return res.status(404).json({ success: false, error: 'Incident not found' });
  broadcast('EMERGENCY_UPDATED', updated);
  res.json({ success: true, data: updated });
});

// Clear stored emergency history
app.delete('/api/emergencies', (req, res) => {
  storage.clear();
  broadcast('EMERGENCIES_CLEARED', {});
  res.json({ success: true, message: 'All emergencies cleared from database' });
});

// Start listening and open serial connection
server.listen(PORT, HOST, () => {
  console.log(`[SERVER] RESQMESH Backend running on http://${HOST}:${PORT}`);
  console.log(`[SERVER] WebSocket bridge ready at ws://${HOST}:${PORT}/ws`);
  console.log(`[SERVER] Initializing hardware link to Node 03 Gateway...`);
  bridge.open();
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n[SERVER] Graceful shutdown initiated...');
  await bridge.close();
  server.close(() => {
    console.log('[SERVER] Server closed.');
    process.exit(0);
  });
});
