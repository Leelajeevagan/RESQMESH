// RESQMESH Node 03 Gateway Packet Parser
// Parses incoming serial lines from physical Node 03 (ESP32 Gateway Node)
// Handles formats such as:
// Line 1: MESSAGE RECEIVED AT GATEWAY
// Line 2: Data: SOS,RQ003,MEDICAL,COUNT=2,INFO=Person injured,LAT=13.082700,LON=80.270700
// Line 3: RSSI: -20 dBm
// Or hardware button packets:
// Data: SOS,RQ001,GENERAL,COUNT=1,INFO=Hardware SOS button,NO_GPS
// Or legacy formats: SOS,RQ001,NO_GPS / SOS,RQ001,GENERAL,NO_GPS

export function parseSosPayload(payloadStr, rssiVal = null, rawLine = '') {
  // Strip whitespace and optional prefix like "Data: "
  const cleaned = payloadStr.replace(/^.*?SOS,/i, 'SOS,').trim();
  const tokens = cleaned.split(',').map(t => t.trim());

  if (tokens[0].toUpperCase() !== 'SOS') {
    return null;
  }

  const requestId = tokens[1] || 'RQ001';
  let emergencyType = 'GENERAL';
  let location = 'NO_GPS';
  let peopleAffected = 1;
  let infoText = '';

  const knownTypes = ['GENERAL', 'MEDICAL', 'ACCIDENT', 'FIRE', 'NATURAL_DISASTER', 'SECURITY', 'FLOOD', 'OTHER'];

  // 1. Extract emergency type (token 2 if present and not a key=value pair)
  if (tokens.length >= 3 && !tokens[2].includes('=')) {
    const candidateType = tokens[2].toUpperCase();
    if (knownTypes.includes(candidateType)) {
      emergencyType = candidateType;
    }
  }

  // 2. Parse COUNT=
  const countMatch = payloadStr.match(/COUNT=(\d+)/i);
  if (countMatch) {
    peopleAffected = parseInt(countMatch[1], 10) || 1;
  }

  // 3. Parse INFO=
  const infoMatch = payloadStr.match(/INFO=([^,]+)/i);
  if (infoMatch) {
    infoText = infoMatch[1].trim();
  }

  // 4. Parse Coordinates: LAT=... and LON=...
  let latitude = null;
  let longitude = null;
  let locationDisplay = 'LOCATION UNAVAILABLE';
  let locationSource = 'UNKNOWN';

  const latMatch = payloadStr.match(/LAT=([+-]?\d+(?:\.\d+)?)/i);
  const lonMatch = payloadStr.match(/LON=([+-]?\d+(?:\.\d+)?)/i);

  if (latMatch && lonMatch) {
    const lat = parseFloat(latMatch[1]);
    const lon = parseFloat(lonMatch[1]);
    if (!isNaN(lat) && !isNaN(lon) && lat >= -90.0 && lat <= 90.0 && lon >= -180.0 && lon <= 180.0) {
      latitude = lat;
      longitude = lon;
      location = `${lat.toFixed(6)},${lon.toFixed(6)}`;
      locationSource = 'BROWSER';
      const latDir = lat >= 0 ? 'N' : 'S';
      const lonDir = lon >= 0 ? 'E' : 'W';
      locationDisplay = `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
    }
  }

  // Fallback for legacy format with raw coordinates: SOS,RQ001,13.08:80.27
  if (latitude === null && !payloadStr.includes('NO_GPS')) {
    for (let i = 2; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!tok.includes('=') && !knownTypes.includes(tok.toUpperCase()) && tok !== 'NO_GPS') {
        const coordMatch = tok.match(/(-?\d+\.\d+)[:,\s]+(-?\d+\.\d+)/);
        if (coordMatch) {
          latitude = parseFloat(coordMatch[1]);
          longitude = parseFloat(coordMatch[2]);
          location = tok;
          locationDisplay = `${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°`;
          locationSource = 'BROWSER';
          break;
        } else if (tok.length > 2) {
          location = tok;
          locationDisplay = tok;
          locationSource = 'NODE_REPORTED';
          break;
        }
      }
    }
  }

  // If coordinates are unavailable, explicitly mark as UNKNOWN
  if (latitude === null) {
    location = 'NO_GPS';
    locationDisplay = 'LOCATION UNAVAILABLE';
    locationSource = 'UNKNOWN';
  }

  // Parse RSSI (integer)
  let rssiNum = -77;
  if (rssiVal !== null && rssiVal !== undefined) {
    if (typeof rssiVal === 'number') {
      rssiNum = rssiVal;
    } else {
      const match = String(rssiVal).match(/(-?\d+)/);
      if (match) rssiNum = parseInt(match[1], 10);
    }
  }

  // Description construction
  let description = infoText;
  if (!description) {
    if (payloadStr.includes('Hardware SOS button')) {
      description = 'Physical hardware SOS triggered on Node 01. Ingested via Node 03 Gateway over 433 MHz LoRa mesh.';
    } else {
      description = `${emergencyType} SOS received from Node 01. Ingested via Node 03 Gateway over 433 MHz LoRa mesh (RSSI: ${rssiNum} dBm).`;
    }
  }

  const nowDate = new Date();
  const nowIso = nowDate.toISOString();
  const timeDisplay = nowDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

  // Return object strictly containing user required fields plus compatibility fields
  return {
    // Exact user-specified required fields:
    requestId: requestId,
    type: emergencyType,
    location: location,
    rssi: rssiNum,
    source: 'NODE_1',
    gateway: 'NODE_3',
    status: 'ACTIVE',
    timestamp: nowIso,

    // Frontend UI compatibility fields:
    id: `inc-hw-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    timeDisplay: timeDisplay,
    emergencyType: emergencyType,
    emergencyTypeLabel: `${emergencyType} EMERGENCY`,
    originNodeId: 'NODE 01',
    originNodeName: 'Node 01 (ESP32 User Node)',
    gatewayNodeId: 'NODE 03',
    gatewayNodeName: 'Node 03 (Command Gateway)',
    locationDisplay: locationDisplay,
    locationSource: locationSource,
    latitude: latitude,
    longitude: longitude,
    peopleAffected: peopleAffected,
    info: infoText,
    description: description,
    networkPath: 'NODE 01 → NODE 02 → NODE 03',
    frequency: '433 MHz',
    rawPacket: rawLine || cleaned,
    createdAt: nowIso,
    acknowledgedAt: null,
    assignedResponderId: null,
    resolvedAt: null,
    isDemo: false
  };
}

export class GatewayStreamParser {
  constructor(onPacketCallback, onLogCallback, onHeartbeatCallback) {
    this.onPacket = onPacketCallback || (() => {});
    this.onLog = onLogCallback || (() => {});
    this.onHeartbeat = onHeartbeatCallback || (() => {});
    this.pendingEvent = null;
    this.pendingTimer = null;
  }

  feedLine(rawLine) {
    const line = (rawLine || '').trim();
    if (!line) return;

    this.onLog({
      timestamp: new Date().toLocaleTimeString(),
      type: 'RX',
      text: line
    });

    // Check for heartbeat / ping packets: e.g. "PING,NODE1,HEARTBEAT" or "PING,NODE2"
    if (line.includes('PING') || line.includes('HEARTBEAT')) {
      const nodeId = line.includes('NODE2') ? 'node-02' : 'node-01';
      this.onLog({
        timestamp: new Date().toLocaleTimeString(),
        type: 'HEARTBEAT',
        text: `LoRa Mesh Heartbeat received from ${nodeId.toUpperCase()} (${line})`
      });
      this.onHeartbeat({ nodeId, rawLine: line, timestamp: Date.now() });
      return;
    }

    // Check for inline single-line packet containing both SOS and RSSI
    // e.g. "Data: SOS,RQ003,MEDICAL,COUNT=2,INFO=Injured,LAT=13.08,LON=80.27 RSSI: -20 dBm"
    if (line.includes('SOS,') && /RSSI:\s*(-?\d+)/i.test(line)) {
      this.flushPending();
      const rssiMatch = line.match(/RSSI:\s*(-?\d+)/i);
      const rssi = rssiMatch ? parseInt(rssiMatch[1], 10) : -77;
      const parsed = parseSosPayload(line, rssi, line);
      if (parsed) {
        this.onPacket(parsed);
      }
      return;
    }

    // Check if line contains SOS data
    if (line.includes('SOS,')) {
      this.flushPending();
      this.pendingEvent = {
        line: line,
        timestamp: Date.now()
      };

      // Set timeout to emit even if RSSI line doesn't follow
      this.pendingTimer = setTimeout(() => {
        if (this.pendingEvent) {
          const parsed = parseSosPayload(this.pendingEvent.line, -77, this.pendingEvent.line);
          this.pendingEvent = null;
          if (parsed) {
            this.onPacket(parsed);
          }
        }
      }, 350);
      return;
    }

    // Check if line is RSSI and we have a pending SOS packet
    const rssiMatch = line.match(/RSSI:\s*(-?\d+)/i);
    if (rssiMatch && this.pendingEvent) {
      clearTimeout(this.pendingTimer);
      const rssi = parseInt(rssiMatch[1], 10);
      const fullRaw = `${this.pendingEvent.line} | ${line}`;
      const parsed = parseSosPayload(this.pendingEvent.line, rssi, fullRaw);
      this.pendingEvent = null;
      if (parsed) {
        this.onPacket(parsed);
      }
      return;
    }

    // Check for gateway header banner
    if (line.includes('MESSAGE RECEIVED AT GATEWAY')) {
      // Notification of upcoming packet; keep listening
    }
  }

  flushPending() {
    if (this.pendingTimer) {
      clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
    if (this.pendingEvent) {
      const parsed = parseSosPayload(this.pendingEvent.line, -77, this.pendingEvent.line);
      this.pendingEvent = null;
      if (parsed) {
        this.onPacket(parsed);
      }
    }
  }

  destroy() {
    this.flushPending();
  }
}
