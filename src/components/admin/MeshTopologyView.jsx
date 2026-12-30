import React, { useState } from 'react';
import { 
  Network, 
  Radio, 
  Cpu, 
  Usb, 
  Laptop, 
  Volume2, 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  Sliders, 
  ShieldCheck,
  Info,
  Wifi,
  WifiOff,
  XCircle,
  RefreshCw,
  Power,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function MeshTopologyView() {
  const { 
    nodes, 
    toggleNodeStatus, 
    setNodeStatus, 
    pingNode, 
    nodePingStates = {}, 
    gatewayState, 
    connectGateway,
    disconnectGateway,
    triggerNode01Buzzer, 
    buzzerTriggered,
    watchdogEnabled,
    setWatchdogEnabled,
    watchdogTimeoutSec,
    setWatchdogTimeoutSec,
    autoWifiProbe,
    setAutoWifiProbe,
    nodeHeartbeats = {}
  } = useResqMesh();

  const [selectedNodeId, setSelectedNodeId] = useState('node-01');

  const node1 = nodes.find(n => n.id === 'node-01') || { status: 'ONLINE', name: 'Tactical User Node' };
  const node2 = nodes.find(n => n.id === 'node-02') || { status: 'ONLINE', name: 'Stationary Repeater Relay' };
  const node3 = nodes.find(n => n.id === 'node-03') || { status: 'ONLINE', name: 'Command Gateway Base Node' };

  const isNode1Online = node1.status === 'ONLINE';
  const isNode2Online = node2.status === 'ONLINE';
  const isNode3Online = node3.status === 'ONLINE' && gatewayState?.isConnected;

  // Real-world multi-hop mesh propagation logic
  const isHop1Active = isNode1Online && isNode2Online;
  const isHop2Active = isNode2Online && isNode3Online;
  const isHop3Active = isNode3Online;

  const onlineCount = [isNode1Online, isNode2Online, isNode3Online].filter(Boolean).length;
  const selectedNode = nodes.find(n => n.id === selectedNodeId) || node1;

  return (
    <div className="mesh-topology-view">
      {/* Header with dynamic online nodes counter */}
      <div className="tactical-card mb-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Network size={24} className="text-cyan animate-pulse" />
            <div>
              <h2 className="font-brand text-lg font-bold text-white tracking-wide">
                PHYSICAL MESH TOPOLOGY &amp; NODE MONITORING
              </h2>
              <p className="text-xs text-muted">
                3 ESP32 nodes operating strictly at 433 MHz LoRa ISM frequency: Node 01 → Node 02 → Node 03 Gateway.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="badge badge-assigned font-mono">
              FIRMWARE: LoRa.begin(433E6)
            </span>
            <span className={`badge ${onlineCount === 3 ? 'badge-resolved' : 'badge-emergency'} font-mono`}>
              NODES: {onlineCount} / 3 ONLINE {onlineCount < 3 ? `(${3 - onlineCount} DISCONNECTED)` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Network Diagram Card */}
      <div className="tactical-card topology-diagram-card">
        <div className="diagram-header flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="font-brand font-bold text-xs uppercase tracking-wider text-muted">
              PROPAGATION PATHWAY DIAGRAM
            </span>
            {onlineCount < 3 && (
              <span className="badge badge-emergency font-mono text-xs animate-pulse">
                <AlertTriangle size={12} className="inline mr-1" />
                MESH DEGRADED: DISCONNECTION DETECTED
              </span>
            )}
          </div>
          <span className="text-xs font-mono text-cyan">Carrier: 433.000 MHz</span>
        </div>

        {/* Interactive SVG Diagram */}
        <div className="diagram-svg-container">
          <svg viewBox="0 0 920 280" className="topology-svg">
            <defs>
              <linearGradient id="link-grad-lora" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff334b" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#00d2ff" />
              </linearGradient>
            </defs>

            {/* Connecting Links */}
            {/* Hop 1: Node 01 -> Node 02 */}
            <path
              d="M 170 120 L 370 120"
              stroke={isHop1Active ? "#8b5cf6" : "#ef4444"}
              strokeWidth={isHop1Active ? "3" : "2.5"}
              strokeDasharray={isHop1Active ? "6 4" : "4 8"}
              className={isHop1Active ? "rf-pulse-link" : ""}
            />

            {/* Hop 2: Node 02 -> Node 03 */}
            <path
              d="M 450 120 L 650 120"
              stroke={isHop2Active ? "#00d2ff" : "#ef4444"}
              strokeWidth={isHop2Active ? "3" : "2.5"}
              strokeDasharray={isHop2Active ? "6 4" : "4 8"}
              className={isHop2Active ? "rf-pulse-link" : ""}
            />

            {/* Hop 3: Node 03 -> Laptop */}
            <path
              d="M 730 120 L 840 120"
              stroke={isHop3Active ? "#10b981" : "#ef4444"}
              strokeWidth="3"
              strokeDasharray={isHop3Active ? "none" : "4 6"}
            />

            {/* Link Telemetry Badges */}
            {/* Hop 1 Badge */}
            <g transform="translate(220, 85)">
              <rect 
                x="0" y="0" width="105" height="24" rx="4" 
                fill={isHop1Active ? "#0f172a" : "#2d0b14"} 
                stroke={isHop1Active ? "#8b5cf6" : "#ef4444"} 
                strokeWidth={isHop1Active ? "1" : "1.5"} 
              />
              <text 
                x="52" y="16" 
                fill={isHop1Active ? "#c084fc" : "#ff6b7d"} 
                fontSize="9" fontWeight="700" textAnchor="middle" fontFamily="var(--font-mono)"
              >
                {isHop1Active ? "LoRa 433 MHz" : "LINK SEVERED"}
              </text>
            </g>

            {/* Hop 2 Badge */}
            <g transform="translate(500, 85)">
              <rect 
                x="0" y="0" width="105" height="24" rx="4" 
                fill={isHop2Active ? "#0f172a" : "#2d0b14"} 
                stroke={isHop2Active ? "#00d2ff" : "#ef4444"} 
                strokeWidth={isHop2Active ? "1" : "1.5"} 
              />
              <text 
                x="52" y="16" 
                fill={isHop2Active ? "#38bdf8" : "#ff6b7d"} 
                fontSize="9" fontWeight="700" textAnchor="middle" fontFamily="var(--font-mono)"
              >
                {isHop2Active ? "LoRa 433 MHz" : (isNode2Online ? "GATEWAY DOWN" : "RELAY OFFLINE")}
              </text>
            </g>

            {/* Hop 3 Badge */}
            <g transform="translate(745, 85)">
              <rect 
                x="0" y="0" width="80" height="24" rx="4" 
                fill={isHop3Active ? "#0f172a" : "#2d0b14"} 
                stroke={isHop3Active ? "#10b981" : "#ef4444"} 
                strokeWidth={isHop3Active ? "1" : "1.5"} 
              />
              <text 
                x="40" y="16" 
                fill={isHop3Active ? "#34d399" : "#ff6b7d"} 
                fontSize="9" fontWeight="700" textAnchor="middle" fontFamily="var(--font-mono)"
              >
                {isHop3Active ? "USB Serial" : "USB SEVERED"}
              </text>
            </g>

            {/* ===============================================================
               NODE 01: USER NODE
               =============================================================== */}
            <g 
              className="svg-node-group cursor-pointer"
              onClick={() => setSelectedNodeId('node-01')}
              transform="translate(80, 50)"
            >
              <rect 
                x="0" y="0" width="130" height="140" rx="8" 
                fill={!isNode1Online ? "#231118" : (selectedNodeId === 'node-01' ? '#1c1b30' : '#131c31')} 
                stroke={!isNode1Online ? "#ef4444" : (selectedNodeId === 'node-01' ? '#ff334b' : '#334155')} 
                strokeWidth={!isNode1Online || selectedNodeId === 'node-01' ? '2' : '1'} 
              />
              
              {/* Inner Circle Icon */}
              <circle 
                cx="65" cy="40" r="22" 
                fill={!isNode1Online ? "#3b111a" : "#261219"} 
                stroke={!isNode1Online ? "#ef4444" : "#ff334b"} 
                strokeWidth="2" 
              />
              <text 
                x="65" y="45" 
                fill={!isNode1Online ? "#ef4444" : "#ff334b"} 
                fontSize="16" textAnchor="middle" fontWeight="bold"
              >
                01
              </text>

              <text x="65" y="82" fill="#ffffff" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="var(--font-brand)">
                NODE 01
              </text>
              <text x="65" y="98" fill={isNode1Online ? "#ff6b7d" : "#94a3b8"} fontSize="9.5" fontWeight="600" textAnchor="middle" fontFamily="var(--font-mono)">
                USER NODE
              </text>

              {/* Status Indicator & DISCONNECTION SYMBOL */}
              {isNode1Online ? (
                <>
                  <circle cx="20" cy="18" r="4.5" fill="#10b981" />
                  <circle cx="20" cy="18" r="8" fill="none" stroke="#10b981" strokeWidth="1" opacity="0.4" />
                  <text x="65" y="115" fill="#fbbf24" fontSize="8.5" textAnchor="middle" fontFamily="var(--font-mono)">
                    GPS: NOT INSTALLED
                  </text>
                </>
              ) : (
                /* DISCONNECTED SYMBOL: Pulsing red dot + red cross + warning banner */
                <>
                  <circle cx="20" cy="18" r="5" fill="#ef4444" />
                  <circle cx="20" cy="18" r="9" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" strokeWidth="1.2" />
                  {/* Top-Right Disconnection Cross Icon */}
                  <g transform="translate(100, 10)">
                    <rect x="0" y="0" width="18" height="18" rx="4" fill="#dc2626" />
                    <line x1="5" y1="5" x2="13" y2="13" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                    <line x1="13" y1="5" x2="5" y2="13" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                  </g>
                  {/* Prominent Red Disconnection Badge Banner */}
                  <rect x="10" y="108" width="110" height="22" rx="4" fill="#dc2626" />
                  <text x="65" y="123" fill="#ffffff" fontSize="9.5" fontWeight="800" textAnchor="middle" fontFamily="var(--font-mono)">
                    DISCONNECTED
                  </text>
                </>
              )}
            </g>

            {/* ===============================================================
               NODE 02: RELAY NODE
               =============================================================== */}
            <g 
              className="svg-node-group cursor-pointer"
              onClick={() => setSelectedNodeId('node-02')}
              transform="translate(360, 50)"
            >
              <rect 
                x="0" y="0" width="130" height="140" rx="8" 
                fill={!isNode2Online ? "#231118" : (selectedNodeId === 'node-02' ? '#1c1b30' : '#131c31')} 
                stroke={!isNode2Online ? "#ef4444" : (selectedNodeId === 'node-02' ? '#8b5cf6' : '#334155')} 
                strokeWidth={!isNode2Online || selectedNodeId === 'node-02' ? '2' : '1'} 
              />
              <circle 
                cx="65" cy="40" r="22" 
                fill={!isNode2Online ? "#3b111a" : "#1e1830"} 
                stroke={!isNode2Online ? "#ef4444" : "#8b5cf6"} 
                strokeWidth="2" 
              />
              <text 
                x="65" y="45" 
                fill={!isNode2Online ? "#ef4444" : "#8b5cf6"} 
                fontSize="16" textAnchor="middle" fontWeight="bold"
              >
                02
              </text>
              <text x="65" y="82" fill="#ffffff" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="var(--font-brand)">
                NODE 02
              </text>
              <text x="65" y="98" fill={isNode2Online ? "#c084fc" : "#94a3b8"} fontSize="9.5" fontWeight="600" textAnchor="middle" fontFamily="var(--font-mono)">
                RELAY NODE
              </text>

              {/* Status Indicator & DISCONNECTION SYMBOL */}
              {isNode2Online ? (
                <>
                  <circle cx="20" cy="18" r="4.5" fill="#10b981" />
                  <circle cx="20" cy="18" r="8" fill="none" stroke="#10b981" strokeWidth="1" opacity="0.4" />
                  <text x="65" y="115" fill="#94a3b8" fontSize="8.5" textAnchor="middle" fontFamily="var(--font-mono)">
                    Stationary Repeater
                  </text>
                </>
              ) : (
                /* DISCONNECTED SYMBOL for Node 2 */
                <>
                  <circle cx="20" cy="18" r="5" fill="#ef4444" />
                  <circle cx="20" cy="18" r="9" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" strokeWidth="1.2" />
                  {/* Top-Right Disconnection Cross Icon */}
                  <g transform="translate(100, 10)">
                    <rect x="0" y="0" width="18" height="18" rx="4" fill="#dc2626" />
                    <line x1="5" y1="5" x2="13" y2="13" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                    <line x1="13" y1="5" x2="5" y2="13" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                  </g>
                  {/* Prominent Red Disconnection Badge Banner */}
                  <rect x="10" y="108" width="110" height="22" rx="4" fill="#dc2626" />
                  <text x="65" y="123" fill="#ffffff" fontSize="9.5" fontWeight="800" textAnchor="middle" fontFamily="var(--font-mono)">
                    DISCONNECTED
                  </text>
                </>
              )}
            </g>

            {/* ===============================================================
               NODE 03: GATEWAY NODE
               =============================================================== */}
            <g 
              className="svg-node-group cursor-pointer"
              onClick={() => setSelectedNodeId('node-03')}
              transform="translate(640, 50)"
            >
              <rect 
                x="0" y="0" width="130" height="140" rx="8" 
                fill={!isNode3Online ? "#231118" : (selectedNodeId === 'node-03' ? '#1c1b30' : '#131c31')} 
                stroke={!isNode3Online ? "#ef4444" : (selectedNodeId === 'node-03' ? '#00d2ff' : '#334155')} 
                strokeWidth={!isNode3Online || selectedNodeId === 'node-03' ? '2' : '1'} 
              />
              <circle 
                cx="65" cy="40" r="22" 
                fill={!isNode3Online ? "#3b111a" : "#0d2438"} 
                stroke={!isNode3Online ? "#ef4444" : "#00d2ff"} 
                strokeWidth="2" 
              />
              <text 
                x="65" y="45" 
                fill={!isNode3Online ? "#ef4444" : "#00d2ff"} 
                fontSize="16" textAnchor="middle" fontWeight="bold"
              >
                03
              </text>
              <text x="65" y="82" fill="#ffffff" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="var(--font-brand)">
                NODE 03
              </text>
              <text x="65" y="98" fill={isNode3Online ? "#38bdf8" : "#94a3b8"} fontSize="9.5" fontWeight="600" textAnchor="middle" fontFamily="var(--font-mono)">
                GATEWAY NODE
              </text>

              {/* Status Indicator & DISCONNECTION SYMBOL */}
              {isNode3Online ? (
                <>
                  <circle cx="20" cy="18" r="4.5" fill="#10b981" />
                  <circle cx="20" cy="18" r="8" fill="none" stroke="#10b981" strokeWidth="1" opacity="0.4" />
                  <text x="65" y="115" fill="#34d399" fontSize="8.5" textAnchor="middle" fontFamily="var(--font-mono)">
                    115200 Baud UART
                  </text>
                </>
              ) : (
                /* DISCONNECTED SYMBOL for Node 3 */
                <>
                  <circle cx="20" cy="18" r="5" fill="#ef4444" />
                  <circle cx="20" cy="18" r="9" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" strokeWidth="1.2" />
                  <g transform="translate(100, 10)">
                    <rect x="0" y="0" width="18" height="18" rx="4" fill="#dc2626" />
                    <line x1="5" y1="5" x2="13" y2="13" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                    <line x1="13" y1="5" x2="5" y2="13" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                  </g>
                  <rect x="10" y="108" width="110" height="22" rx="4" fill="#dc2626" />
                  <text x="65" y="123" fill="#ffffff" fontSize="9.5" fontWeight="800" textAnchor="middle" fontFamily="var(--font-mono)">
                    DISCONNECTED
                  </text>
                </>
              )}
            </g>

            {/* ===============================================================
               LAPTOP: COMMAND CENTER
               =============================================================== */}
            <g transform="translate(835, 65)">
              <rect 
                x="0" y="0" width="70" height="110" rx="6" 
                fill="#0c1424" 
                stroke={isHop3Active ? "#10b981" : "#ef4444"} 
                strokeWidth="1.5" 
              />
              <rect 
                x="15" y="20" width="40" height="28" rx="2" 
                fill="#132438" 
                stroke={isHop3Active ? "#34d399" : "#ff6b7d"} 
                strokeWidth="1" 
              />
              <text x="35" y="70" fill="#ffffff" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="var(--font-brand)">
                LAPTOP
              </text>
              <text x="35" y="84" fill={isHop3Active ? "#10b981" : "#ff6b7d"} fontSize="8" fontWeight="600" textAnchor="middle" fontFamily="var(--font-mono)">
                COMMAND
              </text>
              <text x="35" y="96" fill={isHop3Active ? "#10b981" : "#ff6b7d"} fontSize="8" fontWeight="600" textAnchor="middle" fontFamily="var(--font-mono)">
                {isHop3Active ? "LINKED" : "OFFLINE"}
              </text>
            </g>
          </svg>
        </div>

        {/* Real-time Hardware Link Testing Toolbar */}
        <div className="topology-control-strip mt-3 flex items-center justify-between flex-wrap gap-2 p-2.5 rounded bg-surface border border-border">
          <div className="flex items-center gap-2 text-xs font-mono">
            <Radio size={14} className="text-cyan" />
            <span className="font-bold text-main">HARDWARE LINK CONTROLLER:</span>
            <span className="text-dim text-xs">Test real disconnection states &amp; radio carrier loss</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Node 1 Controller */}
            <div className="flex items-center gap-1">
              <button 
                type="button"
                className={`btn btn-sm font-mono text-xs ${isNode1Online ? 'btn-outline-cyan' : 'btn-emergency'}`}
                onClick={() => toggleNodeStatus('node-01')}
                title="Toggle Node 1 state (Simulate unplugging/disconnecting Node 1)"
              >
                {isNode1Online ? <CheckCircle2 size={12} className="text-green" /> : <XCircle size={12} />}
                <span>NODE 01: {isNode1Online ? 'ONLINE' : 'DISCONNECTED'}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm font-mono text-xs"
                onClick={() => pingNode('node-01')}
                title="Probe Node 1 over physical Wi-Fi AP (192.168.4.1/status)"
              >
                <Wifi size={12} className={nodePingStates['node-01'] === 'PINGING' ? 'animate-spin' : ''} />
                <span>{nodePingStates['node-01'] === 'PINGING' ? 'PROBING...' : 'PING 192.168.4.1'}</span>
              </button>
            </div>

            {/* Node 2 Controller */}
            <div className="flex items-center gap-1">
              <button 
                type="button"
                className={`btn btn-sm font-mono text-xs ${isNode2Online ? 'btn-outline-cyan' : 'btn-emergency'}`}
                onClick={() => toggleNodeStatus('node-02')}
                title="Toggle Node 2 Relay state (Simulate relay disconnect/power off)"
              >
                {isNode2Online ? <CheckCircle2 size={12} className="text-green" /> : <XCircle size={12} />}
                <span>NODE 02: {isNode2Online ? 'ONLINE' : 'DISCONNECTED'}</span>
              </button>
            </div>

            {/* Node 3 Gateway Controller */}
            <div className="flex items-center gap-1">
              <button 
                type="button"
                className={`btn btn-sm font-mono text-xs ${isNode3Online ? 'btn-outline-cyan' : 'btn-emergency'}`}
                onClick={() => toggleNodeStatus('node-03')}
                title="Toggle Node 3 state"
              >
                {isNode3Online ? <CheckCircle2 size={12} className="text-green" /> : <XCircle size={12} />}
                <span>NODE 03: {isNode3Online ? 'ONLINE' : 'DISCONNECTED'}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm font-mono text-xs"
                onClick={connectGateway}
                disabled={gatewayState?.isConnecting}
                title="Detect & connect to Node 3 ESP32 on USB COM8"
              >
                <RefreshCw size={12} className={gatewayState?.isConnecting ? 'animate-spin text-cyan' : ''} />
                <span>{gatewayState?.isConnecting ? 'CONNECTING...' : 'DETECT NODE 03 (COM8)'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Automatic Wireless Liveness / Watchdog Bar */}
        <div className="topology-watchdog-strip mt-2 p-2 rounded bg-surface border border-border flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <Activity size={14} className={watchdogEnabled ? "text-green animate-pulse" : "text-dim"} />
            <span className="font-bold text-main">WIRELESS LIVENESS WATCHDOG:</span>
            <span className={watchdogEnabled ? "text-green" : "text-amber"}>
              {watchdogEnabled ? `ACTIVE (${watchdogTimeoutSec}s LoRa Carrier Timeout)` : 'PAUSED (Manual Mode)'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 cursor-pointer text-dim hover:text-white select-none">
              <input 
                type="checkbox" 
                checked={watchdogEnabled} 
                onChange={(e) => setWatchdogEnabled(e.target.checked)}
                className="cursor-pointer"
              />
              <span>Auto-Detect Timeout ({watchdogTimeoutSec}s)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-dim hover:text-white select-none">
              <input 
                type="checkbox" 
                checked={autoWifiProbe} 
                onChange={(e) => setAutoWifiProbe(e.target.checked)}
                className="cursor-pointer"
              />
              <span>Auto Wi-Fi Probe (192.168.4.1)</span>
            </label>
          </div>
        </div>

        {/* Dynamic Hardware Serial Alert / Lock Warning */}
        {gatewayState?.error && (
          <div className="mt-2.5 p-3 rounded bg-amber-950/60 border border-amber-500/60 text-amber-200 text-xs font-mono flex items-start gap-2.5">
            <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-bold text-amber-300 tracking-wide uppercase">
                NODE 03 GATEWAY DETECTION STATUS
              </div>
              <div className="mt-0.5 text-amber-200/90">{gatewayState.error}</div>
              {gatewayState.error.includes('Arduino IDE') && (
                <div className="mt-2 p-2 rounded bg-black/40 border border-amber-400/40 text-xs text-white">
                  <span className="font-bold text-amber-300">💡 ACTION REQUIRED: </span>
                  Arduino IDE is currently holding exclusive access to <b>COM8</b>. 
                  Please <b>close the Serial Monitor tab</b> inside Arduino IDE (or close Arduino IDE), then click 
                  <button 
                    onClick={connectGateway} 
                    className="inline-flex items-center gap-1 ml-2 px-2 py-0.5 rounded bg-cyan text-black font-bold font-mono text-xs hover:bg-cyan-300 cursor-pointer"
                  >
                    <RefreshCw size={11} /> RETRY DETECT NODE 03
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Node Monitoring Cards Grid */}
      <div className="nodes-details-grid mt-4">
        {/* NODE 01 Card */}
        <div className={`tactical-card node-monitor-box ${!isNode1Online ? 'border-emergency' : (selectedNodeId === 'node-01' ? 'border-glow-red' : '')}`}>
          <div className="tactical-header">
            <div>
              <span className="font-mono text-xs text-dim">NODE ID: NODE 01</span>
              <h3 className="font-brand font-bold text-white text-base">USER NODE</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className={`badge ${isNode1Online ? 'badge-resolved' : 'badge-emergency'} font-mono`}>
                {isNode1Online ? 'ONLINE' : 'DISCONNECTED'}
              </span>
              <span className="badge badge-emergency font-mono">USER BEACON</span>
            </div>
          </div>

          {!isNode1Online && (
            <div className="p-2 mb-3 rounded bg-red-950/40 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2">
              <AlertTriangle size={15} className="text-red-400 shrink-0" />
              <span>HARDWARE DISCONNECTED — Radio carrier lost. Check ESP32 power or battery switch.</span>
            </div>
          )}

          <div className="node-specs-list font-mono text-xs">
            <div className="node-spec-row">
              <span className="spec-k">Connection Link:</span>
              <span className={`spec-v font-bold ${isNode1Online ? 'text-green' : 'text-red-emergency'}`}>
                {isNode1Online ? 'ACTIVE (433 MHz LoRa)' : 'OFFLINE (DISCONNECTED)'}
              </span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Microcontroller:</span>
              <span className="spec-v text-cyan">ESP32 (Dual Core 240MHz)</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">LoRa Radio:</span>
              <span className="spec-v text-cyan">SX1278 (433 MHz)</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Firmware Frequency:</span>
              <span className="spec-v text-white font-bold">433 MHz [LoRa.begin(433E6)]</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">SOS Trigger:</span>
              <span className="spec-v text-white">Physical Push Button (GPIO 15)</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Acoustic Buzzer:</span>
              <span className="spec-v text-green">Piezo Buzzer (2400 Hz)</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Last Known Heartbeat:</span>
              <span className="spec-v text-dim">{node1.lastSeen || 'Real-time'}</span>
            </div>
            <div className="node-spec-row highlight-box">
              <span className="spec-k text-amber font-bold">GPS Sensor:</span>
              <span className="badge badge-emergency font-bold font-mono">NOT INSTALLED</span>
            </div>
          </div>

          <div className="node-card-actions mt-3 flex items-center gap-2">
            <button 
              type="button"
              className={`btn ${isNode1Online ? 'btn-secondary' : 'btn-emergency'} btn-sm font-mono flex-1`}
              onClick={() => toggleNodeStatus('node-01')}
            >
              <Power size={13} />
              <span>{isNode1Online ? 'DISCONNECT NODE 01' : 'RESTORE LINK (ONLINE)'}</span>
            </button>

            <button 
              type="button"
              className={`btn btn-secondary btn-sm font-mono ${buzzerTriggered ? 'border-cyan' : ''}`}
              onClick={triggerNode01Buzzer}
              disabled={!isNode1Online}
              title={isNode1Online ? "Trigger 2400Hz Acoustic Buzzer on Node 1" : "Node 1 is disconnected"}
            >
              <Volume2 size={14} className={buzzerTriggered ? 'text-cyan animate-bounce' : ''} />
              <span>{buzzerTriggered ? 'SENT' : 'BUZZER'}</span>
            </button>
          </div>
        </div>

        {/* NODE 02 Card */}
        <div className={`tactical-card node-monitor-box ${!isNode2Online ? 'border-emergency' : (selectedNodeId === 'node-02' ? 'border-glow-purple' : '')}`}>
          <div className="tactical-header">
            <div>
              <span className="font-mono text-xs text-dim">NODE ID: NODE 02</span>
              <h3 className="font-brand font-bold text-white text-base">RELAY NODE</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className={`badge ${isNode2Online ? 'badge-resolved' : 'badge-emergency'} font-mono`}>
                {isNode2Online ? 'ONLINE' : 'DISCONNECTED'}
              </span>
              <span className="badge badge-assigned font-mono">STATIONARY</span>
            </div>
          </div>

          {!isNode2Online && (
            <div className="p-2 mb-3 rounded bg-red-950/40 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2">
              <AlertTriangle size={15} className="text-red-400 shrink-0" />
              <span>RELAY UNREACHABLE — Mesh forwarding broken. Packets from Node 01 cannot reach Gateway.</span>
            </div>
          )}

          <div className="node-specs-list font-mono text-xs">
            <div className="node-spec-row">
              <span className="spec-k">Connection Link:</span>
              <span className={`spec-v font-bold ${isNode2Online ? 'text-green' : 'text-red-emergency'}`}>
                {isNode2Online ? 'ACTIVE (Autonomous Repeater)' : 'OFFLINE (DISCONNECTED)'}
              </span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Microcontroller:</span>
              <span className="spec-v text-cyan">ESP32</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">LoRa Radio:</span>
              <span className="spec-v text-cyan">SX1278 (433 MHz)</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Firmware Frequency:</span>
              <span className="spec-v text-white font-bold">433 MHz [LoRa.begin(433E6)]</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Relay Position:</span>
              <span className="spec-v text-white">Stationary Hilltop Mast</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Antenna:</span>
              <span className="spec-v text-white">High-Gain Tuned 433 MHz Dipole</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Packet Forwarding:</span>
              <span className={`spec-v ${isNode2Online ? 'text-green' : 'text-red-emergency'}`}>
                {isNode2Online ? 'Autonomous Mesh Relay' : 'RELAY HALTED'}
              </span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Last Known Activity:</span>
              <span className="spec-v text-dim">{node2.lastSeen || 'Just now'}</span>
            </div>
          </div>

          <div className="node-card-actions mt-3">
            <button 
              type="button"
              className={`btn ${isNode2Online ? 'btn-secondary' : 'btn-emergency'} btn-sm font-mono w-full`}
              onClick={() => toggleNodeStatus('node-02')}
            >
              <Power size={13} />
              <span>{isNode2Online ? 'DISCONNECT NODE 02 RELAY' : 'RESTORE RELAY (ONLINE)'}</span>
            </button>
          </div>
        </div>

        {/* NODE 03 Card */}
        <div className={`tactical-card node-monitor-box ${!isNode3Online ? 'border-emergency' : (selectedNodeId === 'node-03' ? 'border-glow-cyan' : '')}`}>
          <div className="tactical-header">
            <div>
              <span className="font-mono text-xs text-dim">NODE ID: NODE 03</span>
              <h3 className="font-brand font-bold text-white text-base">GATEWAY NODE</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className={`badge ${isNode3Online ? 'badge-resolved' : 'badge-emergency'} font-mono`}>
                {isNode3Online ? 'CONNECTED' : 'DISCONNECTED'}
              </span>
              <span className="badge badge-resolved font-mono">BASE GATEWAY</span>
            </div>
          </div>

          {!isNode3Online && (
            <div className="p-2 mb-3 rounded bg-red-950/40 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2">
              <AlertTriangle size={15} className="text-red-400 shrink-0" />
              <span>USB GATEWAY DISCONNECTED — Verify Node 03 USB cable on {gatewayState.portName || 'COM8'}.</span>
            </div>
          )}

          <div className="node-specs-list font-mono text-xs">
            <div className="node-spec-row">
              <span className="spec-k">Hardware Link:</span>
              <span className={`spec-v font-bold ${isNode3Online ? 'text-green' : 'text-red-emergency'}`}>
                {isNode3Online ? `USB Serial Linked (${gatewayState.portName || 'COM8'})` : 'USB UNPLUGGED'}
              </span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Microcontroller:</span>
              <span className="spec-v text-cyan">ESP32</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">LoRa Radio:</span>
              <span className="spec-v text-cyan">SX1278 (433 MHz)</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Firmware Frequency:</span>
              <span className="spec-v text-white font-bold">433 MHz [LoRa.begin(433E6)]</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Serial Baud Rate:</span>
              <span className="spec-v text-cyan font-bold">115200</span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">COM Port:</span>
              <span className="spec-v text-white font-mono">
                {gatewayState.portName || 'COM8'}
              </span>
            </div>
            <div className="node-spec-row">
              <span className="spec-k">Packets Received:</span>
              <span className="spec-v text-green font-bold font-mono">
                {gatewayState.packetsReceived || 0}
              </span>
            </div>
          </div>

          <div className="node-card-actions mt-3 flex items-center gap-2">
            {!isNode3Online ? (
              <button 
                type="button"
                className="btn btn-primary btn-sm font-mono flex-1 flex items-center justify-center gap-1.5"
                onClick={connectGateway}
                disabled={gatewayState?.isConnecting}
              >
                <RefreshCw size={13} className={gatewayState?.isConnecting ? 'animate-spin' : ''} />
                <span>{gatewayState?.isConnecting ? 'DETECTING...' : 'DETECT & CONNECT NODE 03'}</span>
              </button>
            ) : (
              <button 
                type="button"
                className="btn btn-secondary btn-sm font-mono flex-1 flex items-center justify-center gap-1.5"
                onClick={disconnectGateway}
              >
                <Power size={13} />
                <span>DISCONNECT GATEWAY</span>
              </button>
            )}

            <button 
              type="button"
              className="btn btn-secondary btn-sm font-mono"
              onClick={() => toggleNodeStatus('node-03')}
              title="Toggle software status"
            >
              <span>TOGGLE</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

