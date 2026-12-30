// RESQMESH Node 03 Gateway Serial Bridge
// Connects to physical ESP32 Node 03 over USB Serial at 115200 baud
// Reads raw serial output, parses SOS packets, persists to database, and emits real-time events.

import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';
import { GatewayStreamParser } from './parser.js';
import { storage } from './storage.js';

export class SerialBridge {
  constructor(options = {}) {
    this.portName = options.portName || process.env.SERIAL_PORT || 'COM8';
    this.baudRate = parseInt(options.baudRate || process.env.SERIAL_BAUD_RATE || '115200', 10);
    this.port = null;
    this.parser = null;
    this.streamParser = null;
    this.isConnected = false;
    this.isConnecting = false;
    this.lastError = null;
    this.packetsReceived = 0;
    this.lastPacket = null;
    this.reconnectTimer = null;
    this.autoReconnect = true;

    this.rawLogs = [
      {
        timestamp: new Date().toLocaleTimeString(),
        type: 'SYSTEM',
        text: `RESQMESH Backend Bridge initializing for Node 03 Gateway on ${this.portName} @ ${this.baudRate} baud.`
      }
    ];

    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(event, data) {
    this.listeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (err) {
        console.error('[BRIDGE] Listener notification error:', err.message);
      }
    });
  }

  addLog(type, text) {
    const entry = {
      timestamp: new Date().toLocaleTimeString(),
      type,
      text
    };
    this.rawLogs.unshift(entry);
    if (this.rawLogs.length > 100) this.rawLogs.pop();
    this.notify('log', entry);
  }

  getStatus() {
    return {
      isConnected: this.isConnected,
      isConnecting: this.isConnecting,
      portName: this.portName,
      baudRate: this.baudRate,
      error: this.lastError,
      packetsReceived: this.packetsReceived,
      lastPacket: this.lastPacket,
      rawLogs: this.rawLogs
    };
  }

  async listPorts() {
    try {
      const ports = await SerialPort.list();
      return ports.map(p => ({
        path: p.path,
        manufacturer: p.manufacturer || 'Unknown',
        friendlyName: p.friendlyName || p.path,
        pnpId: p.pnpId,
        vendorId: p.vendorId,
        productId: p.productId
      }));
    } catch (err) {
      console.error('[BRIDGE] Error listing serial ports:', err.message);
      return [];
    }
  }

  open() {
    if (this.port && this.port.isOpen) {
      console.log(`[BRIDGE] Port ${this.portName} is already open.`);
      return;
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    // Thoroughly clean up any previous port instance to prevent leaked handles
    if (this.port) {
      try {
        this.port.removeAllListeners();
        if (this.port.isOpen) {
          this.port.close();
        }
      } catch (e) {}
      this.port = null;
    }

    this.isConnecting = true;
    this.notify('status', this.getStatus());
    this.addLog('SYSTEM', `Attempting to open Node 03 USB Serial on ${this.portName} @ ${this.baudRate} baud...`);

    try {
      this.port = new SerialPort({
        path: this.portName,
        baudRate: this.baudRate,
        autoOpen: false
      });

      this.streamParser = new GatewayStreamParser(
        (packet) => this.handleParsedEmergency(packet),
        (logEntry) => {
          this.rawLogs.unshift(logEntry);
          if (this.rawLogs.length > 100) this.rawLogs.pop();
          this.notify('log', logEntry);
        },
        (heartbeat) => {
          this.notify('heartbeat', heartbeat);
        }
      );

      const readline = this.port.pipe(new ReadlineParser({ delimiter: '\r\n' }));
      readline.on('data', (line) => {
        if (this.streamParser) {
          this.streamParser.feedLine(line);
        }
      });

      this.port.on('open', () => {
        this.isConnected = true;
        this.isConnecting = false;
        this.lastError = null;
        console.log(`[BRIDGE] Successfully connected to Node 03 on ${this.portName} @ ${this.baudRate} baud.`);
        this.addLog('SUCCESS', `Node 03 Gateway hardware link ESTABLISHED on ${this.portName} @ ${this.baudRate} baud.`);
        this.notify('status', this.getStatus());
      });

      this.port.on('error', (err) => {
        const msg = err.message || '';
        console.error(`[BRIDGE] Serial port error on ${this.portName}:`, msg);

        let userFriendlyError = `Serial port error: ${msg}`;
        if (msg.includes('File not found') || msg.includes('cannot find the file') || msg.includes('No such file')) {
          userFriendlyError = `Node 03 USB port '${this.portName}' disconnected. Please verify USB cable is connected.`;
        } else if (msg.includes('Access is denied') || msg.includes('Access denied') || msg.includes('Resource temporarily unavailable')) {
          userFriendlyError = `COM port '${this.portName}' is currently locked by another program (e.g. Arduino IDE Serial Monitor). Please close the Serial Monitor tab in Arduino IDE so RESQMESH can connect.`;
        }

        this.lastError = userFriendlyError;
        this.isConnected = false;
        this.isConnecting = false;
        this.addLog('ERROR', userFriendlyError);
        this.notify('status', this.getStatus());

        this.scheduleReconnect();
      });

      this.port.on('close', (err) => {
        const wasConnected = this.isConnected;
        this.isConnected = false;
        this.isConnecting = false;
        console.log(`[BRIDGE] Serial port ${this.portName} closed.`);

        if (wasConnected) {
          this.lastError = `Node 03 gateway on ${this.portName} disconnected.`;
          this.addLog('WARN', `Node 03 gateway disconnected from ${this.portName}.`);
        }
        this.notify('status', this.getStatus());

        this.scheduleReconnect();
      });

      this.port.open((err) => {
        if (err) {
          console.error(`[BRIDGE] Failed to open ${this.portName}:`, err.message);
          let userFriendlyError = err.message;
          if (err.message.includes('File not found') || err.message.includes('cannot find the file') || err.message.includes('No such file')) {
            userFriendlyError = `COM port '${this.portName}' not found. Please connect Node 03 USB cable.`;
          } else if (err.message.includes('Access is denied') || err.message.includes('Access denied')) {
            userFriendlyError = `COM port '${this.portName}' is locked by another program (e.g. Arduino IDE Serial Monitor). Close Arduino IDE Serial Monitor to allow RESQMESH to connect.`;
          }

          if (this.port) {
            try {
              this.port.removeAllListeners();
            } catch (e) {}
            this.port = null;
          }

          this.lastError = userFriendlyError;
          this.isConnected = false;
          this.isConnecting = false;
          this.addLog('ERROR', userFriendlyError);
          this.notify('status', this.getStatus());

          this.scheduleReconnect();
        }
      });
    } catch (err) {
      console.error('[BRIDGE] Exception during port initialization:', err.message);
      this.lastError = err.message;
      this.isConnected = false;
      this.isConnecting = false;
      this.addLog('ERROR', `Initialization error: ${err.message}`);
      this.notify('status', this.getStatus());
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    if (!this.autoReconnect) return;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);

    // Re-check port availability every 2.5 seconds for snappy detection
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      if (!this.isConnected && !this.isConnecting) {
        try {
          const ports = await this.listPorts();
          
          // 1. Direct match on configured port (e.g. COM8)
          const directMatch = ports.find(p => p.path && p.path.toUpperCase() === this.portName.toUpperCase());
          if (directMatch) {
            console.log(`[BRIDGE] Detected ${this.portName} available. Attempting connection...`);
            this.open();
            return;
          }

          // 2. Auto-detect if ESP32 USB-UART (CP210x, CH340, FTDI) was re-enumerated on another COM port
          const espPort = ports.find(p => {
            const vendor = (p.vendorId || '').toUpperCase();
            const mfg = (p.manufacturer || '').toUpperCase();
            const friendly = (p.friendlyName || '').toUpperCase();
            return vendor === '10C4' || // Silicon Labs CP210x
                   vendor === '1A86' || // CH340
                   mfg.includes('SILICON LABS') ||
                   mfg.includes('WCH') ||
                   mfg.includes('FTDI') ||
                   friendly.includes('CP210') ||
                   friendly.includes('CH340') ||
                   friendly.includes('USB TO UART');
          });

          if (espPort && espPort.path) {
            console.log(`[BRIDGE] Auto-detected ESP32 Gateway on new port: ${espPort.path} (was ${this.portName})`);
            this.addLog('SYSTEM', `Auto-detected Node 03 on ${espPort.path}. Switching port...`);
            this.portName = espPort.path;
            this.open();
            return;
          }
        } catch (e) {
          console.warn('[BRIDGE] Auto-detect error:', e.message);
        }

        // Keep probing
        this.scheduleReconnect();
      }
    }, 2500);
  }

  async close() {
    this.autoReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.port && this.port.isOpen) {
      return new Promise((resolve) => {
        this.port.close(() => {
          this.isConnected = false;
          this.isConnecting = false;
          this.notify('status', this.getStatus());
          resolve();
        });
      });
    }
    this.isConnected = false;
    this.isConnecting = false;
    this.notify('status', this.getStatus());
  }

  async changeConfig(newPort, newBaud) {
    console.log(`[BRIDGE] Changing serial config to: ${newPort} @ ${newBaud}`);
    await this.close();
    this.portName = newPort || this.portName;
    if (newBaud) this.baudRate = parseInt(newBaud, 10);
    this.autoReconnect = true;
    this.open();
    return this.getStatus();
  }

  handleParsedEmergency(packet) {
    this.packetsReceived++;
    this.lastPacket = packet.rawPacket || `SOS,${packet.requestId},${packet.type}`;

    console.log(`[BRIDGE] >>> REAL HARDWARE SOS DETECTED! RequestId: ${packet.requestId}, RSSI: ${packet.rssi} dBm`);

    // Persist to server database
    const saved = storage.saveEmergency(packet);

    // Broadcast to WebSocket clients
    this.notify('emergency', saved);
    this.notify('status', this.getStatus());
  }

  sendDownlink(command) {
    if (!this.port || !this.port.isOpen) {
      throw new Error('Cannot send downlink: Serial port is not open.');
    }
    const dataToSend = command.endsWith('\n') ? command : `${command}\n`;
    this.port.write(dataToSend, (err) => {
      if (err) {
        console.error('[BRIDGE] Error sending downlink command:', err.message);
        this.addLog('ERROR', `Failed to transmit downlink: ${err.message}`);
      } else {
        this.addLog('TX', `DOWNLINK CMD -> GATEWAY: ${command.trim()}`);
      }
    });
  }
}
