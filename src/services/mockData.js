// Data models and baseline records for RESQMESH

// Real Hardware Nodes (Exactly 3 hardware nodes)
export const HARDWARE_NODES = [
  {
    id: 'node-01',
    nodeId: 'NODE 01',
    name: 'Tactical User Node',
    type: 'USER NODE',
    components: ['ESP32', 'LoRa SX1278 (433 MHz)', 'SOS Push Button', 'Piezo Buzzer', '433MHz Whip Antenna'],
    gpsInstalled: false, // GPS: NOT INSTALLED
    gpsStatus: 'NOT INSTALLED',
    isStationary: false,
    operatingFreq: '433 MHz',
    firmwareConfig: 'LoRa.begin(433E6)',
    status: 'ONLINE',
    battery: 'N/A', // Never invent if not measured
    rssi: '-77 dBm',
    snr: 'N/A',
    description: 'Wearable/handheld user node equipped with physical tactile SOS switch and downlink acoustic buzzer.',
    lastSeen: '1 min ago'
  },
  {
    id: 'node-02',
    nodeId: 'NODE 02',
    name: 'Stationary Repeater Relay',
    type: 'RELAY NODE',
    components: ['ESP32', 'LoRa SX1278 (433 MHz)', '433MHz High-Gain Antenna'],
    gpsInstalled: false,
    gpsStatus: 'STATIONARY BENCHMARK',
    isStationary: true,
    latitude: 37.7749, // Stationary benchmark reference for LoRa RF multilateration calculation
    longitude: -122.4194,
    operatingFreq: '433 MHz',
    firmwareConfig: 'LoRa.begin(433E6)',
    status: 'ONLINE',
    battery: 'N/A',
    rssi: 'N/A',
    snr: 'N/A',
    description: 'Stationary ridge/hilltop packet forwarding relay. Listens on 433 MHz and immediately re-transmits valid SOS mesh frames.',
    lastSeen: 'Just now'
  },
  {
    id: 'node-03',
    nodeId: 'NODE 03',
    name: 'Command Gateway Base Node',
    type: 'GATEWAY NODE',
    components: ['ESP32', 'LoRa SX1278 (433 MHz)', '433MHz Antenna', 'CP2102 USB Serial Bridge'],
    gpsInstalled: false,
    gpsStatus: 'BASE STATION FIX',
    isStationary: true,
    latitude: 37.7833,
    longitude: -122.4167,
    operatingFreq: '433 MHz',
    firmwareConfig: 'LoRa.begin(433E6)',
    status: 'ONLINE',
    serialBaud: 115200,
    usbConnected: true,
    battery: 'USB Powered',
    rssi: '-77 dBm',
    snr: 'N/A',
    description: 'Base gateway node physically connected via USB Serial at 115200 baud to the operator laptop.',
    lastSeen: 'Real-time'
  }
];

// REAL HARDWARE INCIDENT (Tested and verified from physical ESP32 Node 01 trigger)
export const REAL_HARDWARE_INCIDENT = {
  id: 'inc-real-001',
  requestId: 'RQ001',
  source: 'HARDWARE',
  originNodeId: 'NODE 01',
  originNodeName: 'Node 01 (ESP32 User Node)',
  emergencyType: 'GENERAL',
  emergencyTypeLabel: 'GENERAL SOS',
  status: 'ACTIVE',
  description: 'Physical SOS switch triggered on Node 01 hardware. Transmitted via 433 MHz LoRa through Node 02 relay into Gateway Node 03.',
  peopleAffected: 1,
  latitude: null,
  longitude: null,
  locationSource: 'UNKNOWN',
  locationDisplay: 'LOCATION UNAVAILABLE',
  rssi: '-77 dBm',
  snr: 'N/A',
  networkPath: 'NODE 01 → NODE 02 → NODE 03',
  frequency: '433 MHz',
  rawPacket: 'SOS,RQ001,NO_GPS',
  serialLogSnippet: 'MESSAGE RECEIVED AT GATEWAY\nData: SOS,RQ001,NO_GPS\nRSSI: -77 dBm',
  createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
  acknowledgedAt: null,
  assignedResponderId: null,
  resolvedAt: null,
  isDemo: false
};

// SIMULATED INCIDENTS FOR DEMO MODE ONLY (Clearly labeled DEMO / SIMULATION)
export const DEMO_SIMULATED_INCIDENTS = [
  {
    id: 'inc-demo-002',
    requestId: 'RQ-MOB-782',
    source: 'MOBILE',
    userId: 'usr-409',
    userName: 'Elena Rostova',
    emergencyType: 'MEDICAL',
    emergencyTypeLabel: 'MEDICAL EMERGENCY',
    status: 'ASSIGNED',
    description: 'Severe allergic reaction and breathing difficulty during mountain trail ascent.',
    peopleAffected: 1,
    latitude: 37.7790,
    longitude: -122.4230,
    locationSource: 'MOBILE_GPS',
    locationDisplay: '37.7790° N, 122.4230° W',
    rssi: 'N/A', // Mobile direct web gateway
    snr: 'N/A',
    networkPath: 'Direct Web Mesh Gateway',
    frequency: 'N/A',
    rawPacket: 'N/A',
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    acknowledgedAt: new Date(Date.now() - 16 * 60 * 1000).toISOString(),
    assignedResponderId: 'resp-01',
    resolvedAt: null,
    isDemo: true
  },
  {
    id: 'inc-demo-003',
    requestId: 'RQ-MOB-783',
    source: 'MOBILE',
    userId: 'usr-112',
    userName: 'Marcus Chen',
    emergencyType: 'ACCIDENT',
    emergencyTypeLabel: 'VEHICLE ACCIDENT',
    status: 'ACKNOWLEDGED',
    description: 'Vehicle rolled off switchback road. Fuel odor detected, minor lacerations.',
    peopleAffected: 2,
    latitude: 37.7695,
    longitude: -122.4467,
    locationSource: 'MOBILE_GPS',
    locationDisplay: '37.7695° N, 122.4467° W',
    rssi: 'N/A',
    snr: 'N/A',
    networkPath: 'Direct Web Mesh Gateway',
    frequency: 'N/A',
    rawPacket: 'N/A',
    createdAt: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
    acknowledgedAt: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
    assignedResponderId: null,
    resolvedAt: null,
    isDemo: true
  },
  {
    id: 'inc-demo-004',
    requestId: 'RQ-SIM-433',
    source: 'HARDWARE',
    originNodeId: 'NODE 01',
    originNodeName: 'Node 01 (LoRa Beacon)',
    emergencyType: 'NATURAL_DISASTER',
    emergencyTypeLabel: 'FLASH FLOOD ISOLATION',
    status: 'ACTIVE',
    description: 'Rising water level cutting off access road. LoRa RSSI multilateration approximation active.',
    peopleAffected: 4,
    latitude: 37.7712,
    longitude: -122.4180,
    locationSource: 'LORA_ESTIMATE',
    locationDisplay: 'APPROXIMATE LOCATION',
    locationNotes: 'Estimated using LoRa signal strength — not GPS.',
    rssi: '-82 dBm',
    snr: '+6.5 dB',
    networkPath: 'NODE 01 → NODE 02 → NODE 03',
    frequency: '433 MHz',
    rawPacket: 'SOS,RQSIM433,LORA_EST_R82',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    acknowledgedAt: null,
    assignedResponderId: null,
    resolvedAt: null,
    isDemo: true
  },
  {
    id: 'inc-demo-005',
    requestId: 'RQ-HIST-651',
    source: 'HARDWARE',
    originNodeId: 'NODE 01',
    originNodeName: 'Node 01 (ESP32 User Node)',
    emergencyType: 'FIRE',
    emergencyTypeLabel: 'BRUSH FIRE',
    status: 'RESOLVED',
    description: 'Controlled perimeter burn breach reported near ridge line.',
    peopleAffected: 0,
    latitude: null,
    longitude: null,
    locationSource: 'UNKNOWN',
    locationDisplay: 'LOCATION UNAVAILABLE',
    rssi: '-79 dBm',
    snr: 'N/A',
    networkPath: 'NODE 01 → NODE 02 → NODE 03',
    frequency: '433 MHz',
    rawPacket: 'SOS,RQHIST651,NO_GPS',
    createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
    acknowledgedAt: new Date(Date.now() - 118 * 60 * 1000).toISOString(),
    assignedResponderId: 'resp-02',
    resolvedAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
    isDemo: true
  }
];

// Responders Available & Active
export const INITIAL_RESPONDERS = [
  {
    id: 'resp-01',
    callsign: 'Unit Echo-4',
    name: 'Paramedic Sarah Jenkins',
    unitType: 'ALS Mobile Medical',
    status: 'ASSIGNED',
    currentAssignment: 'RQ-MOB-782',
    channel: 'Tac-Mesh 433-Ch1',
    vehicleId: 'MED-883',
    eta: '4 mins',
    lastUpdate: '1 min ago'
  },
  {
    id: 'resp-02',
    callsign: 'Wildfire Engine 7',
    name: 'Capt. David Vance',
    unitType: 'Rapid Fire Suppression',
    status: 'AVAILABLE',
    currentAssignment: null,
    channel: 'Tac-Mesh 433-Ch2',
    vehicleId: 'ENG-07',
    eta: 'Standby',
    lastUpdate: '3 mins ago'
  },
  {
    id: 'resp-03',
    callsign: 'Rescue Alpha-1',
    name: 'Lt. Michael Rivera',
    unitType: 'Mountain Search & Evac',
    status: 'AVAILABLE',
    currentAssignment: null,
    channel: 'Tac-Mesh 433-Ch3',
    vehicleId: 'SAR-01',
    eta: 'Standby',
    lastUpdate: 'Just now'
  },
  {
    id: 'resp-04',
    callsign: 'Swiftwater Boat 3',
    name: 'Officer Lisa Ray',
    unitType: 'Flood / Water Rescue',
    status: 'OFFLINE',
    currentAssignment: null,
    channel: 'Tac-Mesh 433-Ch4',
    vehicleId: 'BOAT-03',
    eta: 'Depot Maintenance',
    lastUpdate: '45 mins ago'
  }
];

// Registered Users (Privacy-preserving, minimal info)
export const INITIAL_USERS = [
  {
    id: 'usr-001',
    userId: 'USR-8901',
    name: 'Physical Hardware Carrier (Node 01)',
    nodeAssigned: 'NODE 01',
    emergencyCount: 1,
    status: 'ACTIVE_DISTRESS',
    lastActive: 'Just now'
  },
  {
    id: 'usr-409',
    userId: 'USR-4091',
    name: 'Elena Rostova',
    nodeAssigned: 'MOBILE_CLIENT',
    emergencyCount: 1,
    status: 'ACTIVE_DISTRESS',
    lastActive: '18 mins ago'
  },
  {
    id: 'usr-112',
    userId: 'USR-1128',
    name: 'Marcus Chen',
    nodeAssigned: 'MOBILE_CLIENT',
    emergencyCount: 1,
    status: 'ACKNOWLEDGED',
    lastActive: '32 mins ago'
  },
  {
    id: 'usr-990',
    userId: 'USR-9904',
    name: 'Rebecca Torres',
    nodeAssigned: 'MOBILE_CLIENT',
    emergencyCount: 0,
    status: 'READY',
    lastActive: '2 hours ago'
  }
];
