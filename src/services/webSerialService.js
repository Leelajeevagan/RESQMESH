// Backend Serial Bridge Client Service for RESQMESH
// Connects to the backend Node.js Serial Bridge over WebSocket and REST API
// Physical serial communication is handled exclusively by the backend server.
// The browser frontend does NOT directly access the serial port.

class BackendSerialGatewayService {
  constructor() {
    this.ws = null;
    this.isConnected = false;
    this.isConnecting = true;
    this.connectionStatus = 'CONNECTING'; // 'CONNECTED' | 'CONNECTING' | 'DISCONNECTED'
    this.connectedPortName = null;
    this.baudRate = 115200;
    this.packetsReceived = 0;
    this.lastPacket = null;
    this.error = null;
    this.listeners = new Set();
    this.reconnectTimer = null;
    this.pingTimer = null;
    this.rawLogs = [
      {
        timestamp: new Date().toLocaleTimeString(),
        type: 'SYSTEM',
        text: 'RESQMESH Web Client connecting to backend serial bridge on port 3001...'
      }
    ];

    // Start WebSocket connection to backend
    this.connectWebSocket();
  }

  getApiBaseUrl() {
    // If running under Vite proxy or localhost
    if (window.location.port === '5173') {
      return 'http://localhost:3001';
    }
    return '';
  }

  getWsUrl() {
    if (window.location.port === '5173') {
      return 'ws://localhost:3001/ws';
    }
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  }

  connectWebSocket() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.isConnecting = true;
    this.connectionStatus = 'CONNECTING';
    this.notify('status_change', {
      isConnected: false,
      isConnecting: true,
      status: 'CONNECTING',
      port: this.connectedPortName,
      baudRate: this.baudRate,
      error: null
    });

    try {
      const url = this.getWsUrl();
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log('[WS-CLIENT] Connected to RESQMESH backend bridge.');
        this.error = null;
        this.addLog('SYSTEM', 'Connected to RESQMESH backend WebSocket bridge.');

        // Keepalive ping every 15s
        if (this.pingTimer) clearInterval(this.pingTimer);
        this.pingTimer = setInterval(() => {
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'PING' }));
          }
        }, 15000);
      };

      this.ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          this.handleBackendMessage(payload);
        } catch (err) {
          console.warn('[WS-CLIENT] Parse error:', err.message);
        }
      };

      this.ws.onclose = () => {
        if (this.pingTimer) clearInterval(this.pingTimer);
        this.isConnected = false;
        this.isConnecting = false;
        this.connectionStatus = 'DISCONNECTED';
        this.error = 'Backend server disconnected (ws://localhost:3001). Reconnecting...';
        this.addLog('WARN', 'Backend serial bridge disconnected. Retrying in 2s...');

        this.notify('status_change', {
          isConnected: false,
          isConnecting: false,
          status: 'DISCONNECTED',
          port: this.connectedPortName,
          baudRate: this.baudRate,
          error: this.error
        });

        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.isConnected = false;
        this.isConnecting = false;
        this.connectionStatus = 'DISCONNECTED';
        this.error = 'Unable to reach backend serial bridge at http://localhost:3001';
        this.notify('status_change', {
          isConnected: false,
          isConnecting: false,
          status: 'DISCONNECTED',
          port: this.connectedPortName,
          baudRate: this.baudRate,
          error: this.error
        });
      };
    } catch (err) {
      console.error('[WS-CLIENT] Exception creating WebSocket:', err.message);
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      console.log('[WS-CLIENT] Attempting reconnection to backend...');
      this.connectWebSocket();
    }, 2000);
  }

  handleBackendMessage(payload) {
    const { type, data } = payload;

    if (type === 'STATUS_UPDATE') {
      const serialConnected = Boolean(data.isConnected);
      const serialConnecting = Boolean(data.isConnecting);

      this.isConnected = serialConnected;
      this.isConnecting = serialConnecting;
      this.connectionStatus = serialConnected 
        ? 'CONNECTED' 
        : (serialConnecting ? 'CONNECTING' : 'DISCONNECTED');
      this.connectedPortName = data.portName || this.connectedPortName;
      this.baudRate = data.baudRate || this.baudRate;
      this.error = data.error || null;
      this.packetsReceived = data.packetsReceived !== undefined ? data.packetsReceived : this.packetsReceived;
      this.lastPacket = data.lastPacket || this.lastPacket;

      if (Array.isArray(data.rawLogs) && data.rawLogs.length > 0) {
        this.rawLogs = data.rawLogs;
      }

      this.notify('status_change', {
        isConnected: this.isConnected,
        isConnecting: this.isConnecting,
        status: this.connectionStatus,
        port: this.connectedPortName,
        baudRate: this.baudRate,
        error: this.error
      });
    } else if (type === 'EMERGENCY_RECEIVED') {
      this.packetsReceived++;
      this.lastPacket = data.rawPacket || `SOS,${data.requestId},${data.type}`;
      this.notify('packet_received', data);
    } else if (type === 'RAW_LOG') {
      this.rawLogs.unshift(data);
      if (this.rawLogs.length > 100) this.rawLogs.pop();
      this.notify('log_added', data);
    } else if (type === 'INIT_EMERGENCIES') {
      this.notify('emergencies_init', data);
    } else if (type === 'HEARTBEAT_RECEIVED') {
      this.notify('heartbeat_received', data);
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(event, data) {
    this.listeners.forEach((listener) => {
      try {
        listener(event, data);
      } catch (err) {
        console.error('Subscriber error:', err);
      }
    });
  }

  getRawLogs() {
    return this.rawLogs;
  }

  addLog(type, text) {
    const entry = {
      timestamp: new Date().toLocaleTimeString(),
      type,
      text
    };
    this.rawLogs.unshift(entry);
    if (this.rawLogs.length > 100) this.rawLogs.pop();
    this.notify('log_added', entry);
  }

  async connectGateway() {
    try {
      this.addLog('SYSTEM', 'Requesting backend to reconnect Node 03 serial port...');
      const apiBase = this.getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/gateway/reconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      return { success: data.success, error: data.error };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async disconnectGateway() {
    try {
      this.addLog('SYSTEM', 'Requesting backend to disconnect Node 03 serial port...');
      const apiBase = this.getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/gateway/disconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      return { success: data.success };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async changePort(port, baudRate = 115200) {
    try {
      const apiBase = this.getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/config/port`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ port, baudRate })
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to switch port');
      }
      return data;
    } catch (err) {
      this.addLog('ERROR', `Failed to switch COM port: ${err.message}`);
      throw err;
    }
  }

  async listAvailablePorts() {
    try {
      const apiBase = this.getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/ports`);
      const data = await res.json();
      return data.ports || [];
    } catch (err) {
      console.warn('[CLIENT] Error listing ports:', err.message);
      return [];
    }
  }

  async sendDownlink(command) {
    try {
      const apiBase = this.getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/downlink`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command })
      });
      return await res.json();
    } catch (err) {
      this.addLog('ERROR', `Downlink transmission failed: ${err.message}`);
      throw err;
    }
  }


  injectHardwarePacket(packetStr = 'SOS,RQ001,GENERAL,NO_GPS', rssi = '-77 dBm') {
    // Allows testing the verified real hardware frame if desired
    const rssiMatch = String(rssi).match(/(-?\d+)/);
    const rssiNum = rssiMatch ? parseInt(rssiMatch[1], 10) : -77;

    const cleaned = packetStr.replace(/^.*?SOS,/i, 'SOS,').trim();
    const tokens = cleaned.split(',').map(t => t.trim());
    const reqId = tokens[1] || 'RQ001';
    const type = tokens.length >= 4 ? tokens[2].toUpperCase() : 'GENERAL';
    const loc = tokens.length >= 4 ? tokens[3] : (tokens[2] || 'NO_GPS');

    const emergency = {
      id: `inc-hw-${reqId}-${Date.now()}`,
      requestId: reqId,
      type: type,
      emergencyType: type,
      emergencyTypeLabel: `${type} EMERGENCY`,
      location: loc,
      locationDisplay: loc === 'NO_GPS' ? 'LOCATION UNAVAILABLE' : loc,
      latitude: null,
      longitude: null,
      locationSource: 'UNKNOWN',
      rssi: rssiNum,
      source: 'NODE_1',
      originNodeId: 'NODE 01',
      originNodeName: 'Node 01 (ESP32 User Node)',
      gateway: 'NODE_3',
      gatewayNodeId: 'NODE 03',
      status: 'ACTIVE',
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      description: `Physical hardware SOS triggered on Node 01. Ingested via Node 03 Gateway over 433 MHz LoRa mesh (RSSI: ${rssiNum} dBm).`,
      networkPath: 'NODE 01 → NODE 02 → NODE 03',
      frequency: '433 MHz',
      rawPacket: `${packetStr} | RSSI: ${rssi}`,
      isDemo: false
    };

    this.packetsReceived++;
    this.lastPacket = `${packetStr} | RSSI: ${rssi}`;
    this.addLog('HARDWARE_TEST', `MESSAGE RECEIVED AT GATEWAY\nData: ${packetStr}\nRSSI: ${rssi}`);
    this.notify('packet_received', emergency);
    return emergency;
  }
}

export const webSerialService = new BackendSerialGatewayService();
