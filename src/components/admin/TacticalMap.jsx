import React, { useState } from 'react';
import { 
  Compass, 
  Layers, 
  MapPin, 
  Radio, 
  AlertTriangle, 
  Maximize2, 
  Navigation,
  Eye,
  Info
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function TacticalMap({ onSelectIncident }) {
  const { emergencies, nodes } = useResqMesh();
  const [mapLayer, setMapLayer] = useState('grid'); // 'grid' | 'topo' | 'rf_heat'
  const [selectedPin, setSelectedPin] = useState(null);

  // Active incidents with valid location or approximate estimation
  const mappableIncidents = emergencies.filter(e => e.status !== 'RESOLVED');

  return (
    <div className="tactical-map-container">
      {/* Map Control Bar */}
      <div className="map-top-bar">
        <div className="map-title-bar">
          <Compass size={16} className="text-cyan animate-spin-slow" />
          <span className="font-brand uppercase tracking-wider text-xs">
            Tactical Sector Grid // 433 MHz LoRa Coverage (Sector 01)
          </span>
        </div>

        <div className="map-layer-controls">
          <div className="layer-pill-group">
            <button 
              className={`layer-btn ${mapLayer === 'grid' ? 'active' : ''}`}
              onClick={() => setMapLayer('grid')}
            >
              Grid
            </button>
            <button 
              className={`layer-btn ${mapLayer === 'topo' ? 'active' : ''}`}
              onClick={() => setMapLayer('topo')}
            >
              Topo
            </button>
            <button 
              className={`layer-btn ${mapLayer === 'rf_heat' ? 'active' : ''}`}
              onClick={() => setMapLayer('rf_heat')}
            >
              RF Heatmap (433MHz)
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Tactical SVG Map Canvas */}
      <div className="tactical-svg-viewport">
        <svg viewBox="0 0 800 500" className="tactical-svg-canvas">
          <defs>
            {/* Grid Pattern */}
            <pattern id="tactical-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(30, 41, 59, 0.45)" strokeWidth="1" />
            </pattern>
            {/* Radar Circular Concentrics */}
            <radialGradient id="radar-sweep-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(0, 210, 255, 0.08)" />
              <stop offset="60%" stopColor="rgba(0, 210, 255, 0.03)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
            {/* RF Heatmap Gradient */}
            <radialGradient id="node02-rf-range" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(139, 92, 246, 0.28)" />
              <stop offset="70%" stopColor="rgba(139, 92, 246, 0.08)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>

          {/* Background Grid */}
          <rect width="100%" height="100%" fill="#070c18" />
          <rect width="100%" height="100%" fill="url(#tactical-grid)" />

          {/* Concentric Range Rings */}
          <circle cx="400" cy="250" r="120" fill="none" stroke="rgba(0, 210, 255, 0.12)" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="400" cy="250" r="220" fill="none" stroke="rgba(0, 210, 255, 0.08)" strokeWidth="1" strokeDasharray="6 6" />
          <circle cx="400" cy="250" r="320" fill="none" stroke="rgba(0, 210, 255, 0.05)" strokeWidth="1" />

          {/* Crosshairs */}
          <line x1="400" y1="20" x2="400" y2="480" stroke="rgba(0, 210, 255, 0.15)" strokeWidth="1" strokeDasharray="2 4" />
          <line x1="20" y1="250" x2="780" y2="250" stroke="rgba(0, 210, 255, 0.15)" strokeWidth="1" strokeDasharray="2 4" />

          {/* RF Heatmap overlay when enabled */}
          {mapLayer === 'rf_heat' && (
            <>
              <circle cx="400" cy="210" r="180" fill="url(#node02-rf-range)" />
              <circle cx="620" cy="380" r="140" fill="url(#node02-rf-range)" />
            </>
          )}

          {/* Mesh Edge Links between Nodes */}
          {/* Link: Node 01 (Wearable user) <-> Node 02 (Hilltop Relay) */}
          <line 
            x1="180" y1="170" 
            x2="400" y2="210" 
            stroke="var(--lora-purple)" 
            strokeWidth="2" 
            strokeDasharray="6 4"
            className="rf-pulse-link"
          />
          {/* Link: Node 02 (Hilltop Relay) <-> Node 03 (Gateway Base) */}
          <line 
            x1="400" y1="210" 
            x2="620" y2="380" 
            stroke="var(--cyan-primary)" 
            strokeWidth="2.5" 
            strokeDasharray="4 3"
            className="rf-pulse-link"
          />
          {/* USB Link: Node 03 -> Laptop */}
          <line 
            x1="620" y1="380" 
            x2="710" y2="430" 
            stroke="#10b981" 
            strokeWidth="2"
          />

          {/* Link Labels */}
          <text x="270" y="180" fill="var(--lora-purple)" fontSize="10" fontFamily="var(--font-mono)">
            LoRa 433 MHz (-77 dBm)
          </text>
          <text x="500" y="285" fill="var(--cyan-primary)" fontSize="10" fontFamily="var(--font-mono)">
            LoRa 433 MHz Forward
          </text>
          <text x="660" y="420" fill="#10b981" fontSize="9" fontFamily="var(--font-mono)">
            USB 115.2k
          </text>

          {/* STATIONARY NODE 02 (Hilltop Relay Benchmark) */}
          <g className="map-node-marker cursor-pointer" onClick={() => setSelectedPin({ type: 'NODE_02' })}>
            <circle cx="400" cy="210" r="28" fill="rgba(139, 92, 246, 0.15)" stroke="var(--lora-purple)" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="400" cy="210" r="14" fill="#0f172a" stroke="var(--lora-purple)" strokeWidth="2" />
            <circle cx="400" cy="210" r="5" fill="var(--lora-purple)" />
            <text x="400" y="245" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-brand)">
              NODE 02 (RELAY)
            </text>
            <text x="400" y="258" fill="var(--text-dim)" fontSize="9" textAnchor="middle" fontFamily="var(--font-mono)">
              Stationary Hilltop • 433 MHz
            </text>
          </g>

          {/* STATIONARY NODE 03 (Command Gateway Node) */}
          <g className="map-node-marker cursor-pointer" onClick={() => setSelectedPin({ type: 'NODE_03' })}>
            <circle cx="620" cy="380" r="30" fill="rgba(0, 210, 255, 0.15)" stroke="var(--cyan-primary)" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="620" cy="380" r="15" fill="#0f172a" stroke="var(--cyan-primary)" strokeWidth="2" />
            <circle cx="620" cy="380" r="5" fill="var(--cyan-primary)" />
            <text x="620" y="415" fill="#f8fafc" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-brand)">
              NODE 03 (GATEWAY)
            </text>
            <text x="620" y="428" fill="#10b981" fontSize="9" textAnchor="middle" fontFamily="var(--font-mono)">
              USB Serial Link • 115200 Baud
            </text>
          </g>

          {/* OPERATOR LAPTOP (Command Center) */}
          <g>
            <rect x="695" y="420" width="30" height="20" rx="3" fill="#131c31" stroke="#10b981" strokeWidth="1.5" />
            <text x="710" y="455" fill="#10b981" fontSize="9" fontWeight="600" textAnchor="middle" fontFamily="var(--font-mono)">
              LAPTOP CC
            </text>
          </g>

          {/* NODE 01 (USER NODE - Wearable / Hardware SOS Origin) */}
          <g className="map-node-marker cursor-pointer" onClick={() => setSelectedPin({ type: 'NODE_01' })}>
            {/* LoRa RF Approximation Circle (No GPS on Node 01) */}
            <circle cx="180" cy="170" r="45" fill="rgba(255, 51, 75, 0.12)" stroke="var(--red-emergency)" strokeWidth="1" strokeDasharray="4 4" className="pulse-circle" />
            <circle cx="180" cy="170" r="16" fill="#1e1015" stroke="var(--red-emergency)" strokeWidth="2" />
            <circle cx="180" cy="170" r="6" fill="var(--red-emergency)" />
            <text x="180" y="145" fill="var(--red-emergency)" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-brand)">
              NODE 01 (USER NODE)
            </text>
            <text x="180" y="157" fill="#fbbf24" fontSize="9" textAnchor="middle" fontFamily="var(--font-mono)">
              GPS: NOT INSTALLED
            </text>
            <text x="180" y="228" fill="var(--text-dim)" fontSize="8.5" textAnchor="middle" fontFamily="var(--font-mono)">
              RSSI: -77 dBm (Sector Alpha)
            </text>
          </g>

          {/* MOBILE GPS Fix Incident (If Demo Mode or Mobile user submitted GPS) */}
          <g className="cursor-pointer" onClick={() => setSelectedPin({ type: 'MOBILE_GPS' })}>
            <circle cx="490" cy="120" r="12" fill="rgba(56, 189, 248, 0.2)" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="490" cy="120" r="4" fill="#38bdf8" />
            <text x="490" y="100" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="var(--font-brand)">
              RQ-MOB-782
            </text>
            <text x="490" y="142" fill="#38bdf8" fontSize="8.5" textAnchor="middle" fontFamily="var(--font-mono)">
              Mobile GPS Fix
            </text>
          </g>
        </svg>

        {/* Tactical Map Overlay HUD */}
        <div className="map-hud-legend">
          <div className="legend-title font-brand">TACTICAL MAP LEGEND</div>
          <div className="legend-items">
            <div className="legend-item">
              <span className="legend-dot red"></span>
              <span>NODE 01 User Beacon (No GPS / RF Estimated)</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot purple"></span>
              <span>NODE 02 Hilltop Relay (LoRa 433 MHz)</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot cyan"></span>
              <span>NODE 03 Gateway (Base USB Ingest)</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot blue"></span>
              <span>Mobile User (Device GPS Lock)</span>
            </div>
          </div>
        </div>

        {/* Selected Pin Details Box */}
        {selectedPin && (
          <div className="map-detail-card">
            <div className="card-close" onClick={() => setSelectedPin(null)}>×</div>
            {selectedPin.type === 'NODE_01' && (
              <div>
                <div className="font-brand font-bold text-red-emergency text-sm">NODE 01 — USER NODE</div>
                <div className="text-xs text-muted mt-1">Hardware: ESP32 + LoRa SX1278 (433 MHz) + SOS Switch</div>
                <div className="badge badge-emergency font-mono mt-2">GPS: NOT INSTALLED</div>
                <div className="text-xs font-mono text-cyan mt-1">RSSI: -77 dBm | Frequency: 433 MHz</div>
                <div className="text-xs text-dim mt-2">
                  <Info size={12} className="inline mr-1" />
                  Telemetry rule: Never fabricate GPS coordinates. Location is marked UNAVAILABLE.
                </div>
              </div>
            )}
            {selectedPin.type === 'NODE_02' && (
              <div>
                <div className="font-brand font-bold text-lora-purple text-sm">NODE 02 — RELAY NODE</div>
                <div className="text-xs text-muted mt-1">Stationary Hilltop Repeater • ESP32 + LoRa 433 MHz</div>
                <div className="badge badge-assigned font-mono mt-2">STATIONARY BENCHMARK</div>
                <div className="text-xs font-mono text-cyan mt-1">Forwarding latency: ~340ms</div>
              </div>
            )}
            {selectedPin.type === 'NODE_03' && (
              <div>
                <div className="font-brand font-bold text-cyan text-sm">NODE 03 — GATEWAY NODE</div>
                <div className="text-xs text-muted mt-1">ESP32 Base Station connected to Laptop via USB Serial</div>
                <div className="badge badge-resolved font-mono mt-2">115200 BAUD • USB READY</div>
                <div className="text-xs font-mono text-cyan mt-1">Ingests: SOS,RQ001,NO_GPS</div>
              </div>
            )}
            {selectedPin.type === 'MOBILE_GPS' && (
              <div>
                <div className="font-brand font-bold text-cyan text-sm">RQ-MOB-782 — MOBILE USER</div>
                <div className="text-xs text-muted mt-1">Medical Distress Dispatch</div>
                <div className="badge badge-assigned font-mono mt-2">EXACT GPS FIX: 37.7790° N, 122.4230° W</div>
              </div>
            )}
          </div>
        )}

        <div className="map-scale-meter font-mono">
          <span>GRID SCALE 1:25,000</span>
          <div className="scale-bar"></div>
          <span>500m RF Multilateration Sector</span>
        </div>
      </div>
    </div>
  );
}
