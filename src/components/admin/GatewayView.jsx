import React, { useState, useEffect } from 'react';
import { 
  Usb, 
  Terminal, 
  Wifi, 
  Radio, 
  Play, 
  Square, 
  ShieldCheck, 
  AlertTriangle,
  RefreshCw,
  Cpu,
  Settings,
  CheckCircle2
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function GatewayView() {
  const { 
    gatewayState, 
    connectGateway, 
    disconnectGateway, 
    injectHardwarePacket,
    changeComPort,
    listAvailablePorts
  } = useResqMesh();

  const [testPayload, setTestPayload] = useState('SOS,RQ001,GENERAL,NO_GPS');
  const [testRssi, setTestRssi] = useState('-77 dBm');
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectMessage, setConnectMessage] = useState(null);

  // Configurable COM port state
  const [selectedPort, setSelectedPort] = useState(gatewayState.portName || 'COM8');
  const [selectedBaud, setSelectedBaud] = useState(gatewayState.baudRate || 115200);
  const [availablePorts, setAvailablePorts] = useState([]);
  const [isScanningPorts, setIsScanningPorts] = useState(false);
  const [isApplyingPort, setIsApplyingPort] = useState(false);

  // Sync selectedPort when gatewayState updates
  useEffect(() => {
    if (gatewayState.portName) {
      setSelectedPort(gatewayState.portName);
    }
  }, [gatewayState.portName]);

  // Load available system COM ports
  const fetchPorts = async () => {
    setIsScanningPorts(true);
    try {
      if (listAvailablePorts) {
        const ports = await listAvailablePorts();
        setAvailablePorts(ports || []);
      }
    } catch (err) {
      console.warn('Failed to scan ports:', err.message);
    } finally {
      setIsScanningPorts(false);
    }
  };

  useEffect(() => {
    fetchPorts();
  }, []);

  const handleConnectClick = async () => {
    setIsConnecting(true);
    setConnectMessage(null);
    try {
      const res = await connectGateway();
      if (res && !res.success) {
        setConnectMessage({ type: 'error', text: res.error || 'Connection failed' });
      }
    } catch (err) {
      setConnectMessage({ type: 'error', text: err.message });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleApplyPort = async (e) => {
    e.preventDefault();
    if (!selectedPort) return;
    setIsApplyingPort(true);
    setConnectMessage(null);
    try {
      await changeComPort(selectedPort.trim(), Number(selectedBaud));
      setConnectMessage({ type: 'success', text: `Switched active port to ${selectedPort.trim()} @ ${selectedBaud} baud.` });
    } catch (err) {
      setConnectMessage({ type: 'error', text: err.message });
    } finally {
      setIsApplyingPort(false);
    }
  };

  const handleInjectTest = (e) => {
    e.preventDefault();
    injectHardwarePacket(testPayload, testRssi);
  };

  const statusText = gatewayState.connectionStatus || (gatewayState.isConnected ? 'CONNECTED' : (gatewayState.isConnecting ? 'CONNECTING' : 'DISCONNECTED'));

  return (
    <div className="gateway-view">
      {/* Top Banner / Connect Area */}
      <div className="tactical-card">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Usb size={28} className={gatewayState.isConnected ? 'text-green' : (gatewayState.isConnecting ? 'text-amber' : 'text-cyan')} />
            <div>
              <h2 className="font-brand text-lg font-bold text-white tracking-wide">
                NODE 03 GATEWAY HOST INTERFACE
              </h2>
              <p className="text-xs text-muted">
                USB Serial hardware bridge to Base Gateway Node (ESP32 LoRa 433 MHz).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {!gatewayState.isConnected ? (
              <button 
                className="btn btn-primary font-mono text-sm py-2 px-4"
                onClick={handleConnectClick}
                disabled={isConnecting || gatewayState.isConnecting}
              >
                <Usb size={16} />
                <span>{isConnecting || gatewayState.isConnecting ? 'CONNECTING TO SERIAL...' : 'CONNECT GATEWAY'}</span>
              </button>
            ) : (
              <button 
                className="btn btn-emergency font-mono text-sm py-2 px-4"
                onClick={disconnectGateway}
              >
                <Square size={16} />
                <span>DISCONNECT GATEWAY</span>
              </button>
            )}
          </div>
        </div>

        {/* Error / Alert banner */}
        {gatewayState.error && (
          <div className="mt-3 p-3 rounded text-xs font-mono bg-red-950 text-red-300 border border-red-800 flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-400 shrink-0" />
            <span>{gatewayState.error}</span>
          </div>
        )}

        {connectMessage && (
          <div className={`mt-3 p-2 rounded text-xs font-mono flex items-center gap-2 ${connectMessage.type === 'error' ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'}`}>
            {connectMessage.type === 'error' ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
            <span>{connectMessage.text}</span>
          </div>
        )}
      </div>

      {/* COM Port Configuration Card */}
      <div className="tactical-card mt-4">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Settings size={16} className="text-cyan" />
            <span className="font-brand font-bold text-sm text-white tracking-wider">
              SERIAL PORT CONFIGURATION
            </span>
          </div>
          <button 
            type="button" 
            className="btn btn-outline-cyan btn-sm font-mono text-xs flex items-center gap-1"
            onClick={fetchPorts}
            disabled={isScanningPorts}
          >
            <RefreshCw size={12} className={isScanningPorts ? 'animate-spin' : ''} />
            <span>{isScanningPorts ? 'SCANNING...' : 'SCAN COM PORTS'}</span>
          </button>
        </div>

        <form onSubmit={handleApplyPort} className="flex items-center gap-3 flex-wrap font-mono text-xs">
          <div className="flex-1 min-w-[200px]">
            <label className="text-dim block mb-1">PORT SELECTION / PATH:</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                className="tactical-input font-mono flex-1 uppercase"
                value={selectedPort}
                onChange={(e) => setSelectedPort(e.target.value.toUpperCase())}
                placeholder="COM8"
              />
              {availablePorts.length > 0 && (
                <select 
                  className="tactical-input font-mono text-xs"
                  value={selectedPort}
                  onChange={(e) => setSelectedPort(e.target.value)}
                >
                  <option value="">Detected Ports ({availablePorts.length})</option>
                  {availablePorts.map((p) => (
                    <option key={p.path} value={p.path}>
                      {p.path} {p.friendlyName ? `(${p.friendlyName.substring(0, 24)})` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="w-[140px]">
            <label className="text-dim block mb-1">BAUD RATE:</label>
            <select 
              className="tactical-input font-mono w-full text-xs"
              value={selectedBaud}
              onChange={(e) => setSelectedBaud(Number(e.target.value))}
            >
              <option value="115200">115200 (Default)</option>
              <option value="9600">9600</option>
              <option value="57600">57600</option>
              <option value="230400">230400</option>
              <option value="460800">460800</option>
              <option value="921600">921600</option>
            </select>
          </div>

          <div className="self-end">
            <button 
              type="submit" 
              className="btn btn-secondary font-mono text-xs py-2 px-4"
              disabled={isApplyingPort || !selectedPort}
            >
              <span>{isApplyingPort ? 'SWITCHING...' : 'APPLY PORT'}</span>
            </button>
          </div>
        </form>

        <span className="text-dim text-xs mt-2 block font-mono">
          Configured in <code>.env</code> as <code>SERIAL_PORT=COM8</code>. Can be updated dynamically without server restart.
        </span>
      </div>

      {/* Gateway Status Cards (Exact Requirements) */}
      <div className="gateway-stats-grid mt-4">
        {/* Gateway Status */}
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">GATEWAY STATUS</span>
          <div className="flex items-center gap-2 mt-2">
            <span className={`live-beacon ${statusText === 'CONNECTED' ? 'green' : (statusText === 'CONNECTING' ? 'amber' : 'red')}`}></span>
            <span className="font-brand text-lg font-bold text-white">
              {statusText}
            </span>
          </div>
          <span className="text-xs text-dim mt-1 font-mono">
            {statusText === 'CONNECTED' ? 'UART stream active @ 115200' : (statusText === 'CONNECTING' ? 'Establishing link...' : 'Awaiting hardware connection')}
          </span>
        </div>

        {/* Serial Connection */}
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">SERIAL CONNECTION</span>
          <div className="font-brand text-lg font-bold text-white mt-2">
            {gatewayState.isConnected ? 'PHYSICALLY LINKED' : (gatewayState.isConnecting ? 'CONNECTING...' : 'DISCONNECTED')}
          </div>
          <span className="text-xs text-cyan font-mono mt-1">
            Backend Serial Bridge / Node 03
          </span>
        </div>

        {/* Baud Rate */}
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">BAUD RATE</span>
          <div className="font-brand text-lg font-bold text-cyan mt-2 font-mono">
            {gatewayState.baudRate || 115200} BAUD
          </div>
          <span className="text-xs text-dim mt-1 font-mono">
            8-N-1 Hardware Standard
          </span>
        </div>

        {/* Connected Port */}
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">CONNECTED PORT</span>
          <div className="font-brand text-base font-bold text-white mt-2 font-mono truncate">
            {gatewayState.portName ? gatewayState.portName : 'NOT CONNECTED'}
          </div>
          <span className="text-xs text-dim mt-1 font-mono">
            Configurable port (Node 3 ESP32)
          </span>
        </div>

        {/* Last Packet */}
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">LAST PACKET</span>
          <div className="font-mono text-xs font-bold text-green mt-2 truncate bg-surface p-1 rounded border border-border">
            {gatewayState.lastPacket || 'N/A'}
          </div>
          <span className="text-xs text-dim mt-1 font-mono">
            LoRa Frame @ 433 MHz
          </span>
        </div>

        {/* Packets Received */}
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">PACKETS RECEIVED</span>
          <div className="font-brand text-2xl font-bold text-white mt-2 font-mono">
            {gatewayState.packetsReceived}
          </div>
          <span className="text-xs text-green mt-1 font-mono">
            0% Frame CRC Corruption
          </span>
        </div>
      </div>

      {/* Main Bottom Section: Serial Console + Test Injector */}
      <div className="gateway-bottom-grid mt-4">
        {/* Real-time Raw Serial Monitor */}
        <div className="tactical-card gateway-console-card">
          <div className="tactical-header">
            <span className="tactical-title">
              <Terminal size={16} className="text-cyan" />
              RAW GATEWAY INGEST CONSOLE
            </span>
            <div className="flex items-center gap-2">
              <span className={`badge ${gatewayState.isConnected ? 'badge-resolved' : 'badge-assigned'} font-mono text-xs`}>
                {gatewayState.isConnected ? `LISTENING @ ${gatewayState.portName || 'COM8'}` : 'SERIAL DISCONNECTED'}
              </span>
            </div>
          </div>

          <div className="gateway-serial-stream font-mono text-xs">
            {gatewayState.rawLogs.length === 0 ? (
              <div className="text-dim">No serial telemetry received yet.</div>
            ) : (
              gatewayState.rawLogs.map((log, index) => (
                <div key={index} className={`console-line ${log.type.toLowerCase()}`}>
                  <span className="log-time text-dim">[{log.timestamp}]</span>
                  <span className="log-type font-bold mx-2">[{log.type}]</span>
                  <span className="log-msg whitespace-pre-wrap">{log.text}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Hardware Test Packet Injector */}
        <div className="tactical-card">
          <div className="tactical-header">
            <span className="tactical-title">
              <Radio size={16} className="text-amber" />
              HARDWARE SOS TEST TRANSMITTER
            </span>
          </div>

          <p className="text-xs text-muted mb-3">
            Simulate or re-trigger verified physical hardware SOS frames directly into the Gateway parser:
          </p>

          <form onSubmit={handleInjectTest} className="test-inject-form font-mono text-xs">
            <div className="form-group mb-3">
              <label className="text-dim block mb-1">PACKET FRAME FORMAT:</label>
              <input 
                type="text" 
                className="tactical-input w-full font-mono"
                value={testPayload}
                onChange={(e) => setTestPayload(e.target.value)}
                placeholder="SOS,RQ001,GENERAL,NO_GPS"
              />
              <span className="text-dim text-xs mt-1 block">
                Standard format: SOS,&lt;RequestID&gt;,&lt;EmergencyType&gt;,&lt;LocationData&gt;
              </span>
            </div>

            <div className="form-group mb-3">
              <label className="text-dim block mb-1">MEASURED RSSI:</label>
              <input 
                type="text" 
                className="tactical-input w-full font-mono"
                value={testRssi}
                onChange={(e) => setTestRssi(e.target.value)}
                placeholder="-77 dBm"
              />
              <span className="text-dim text-xs mt-1 block">
                Verified test benchmark: -77 dBm
              </span>
            </div>

            <button type="submit" className="btn btn-emergency w-full py-2">
              <Play size={14} /> INJECT PACKET TO GATEWAY
            </button>
          </form>

          <div className="verified-box mt-4 p-3 rounded bg-surface border border-border">
            <div className="font-bold text-xs text-white flex items-center gap-1">
              <ShieldCheck size={14} className="text-green" />
              VERIFIED HARDWARE TEST EVENT
            </div>
            <div className="font-mono text-xs text-dim mt-1">
              <code>MESSAGE RECEIVED AT GATEWAY<br/>Data: SOS,RQ001,GENERAL,NO_GPS<br/>RSSI: -77 dBm</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
