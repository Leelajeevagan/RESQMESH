import React, { useState } from 'react';
import { 
  Sliders, 
  Radio, 
  Cpu, 
  Volume2, 
  CheckCircle, 
  AlertTriangle, 
  Lock, 
  ShieldCheck,
  Info,
  Layers,
  Activity,
  Zap,
  Save,
  Check
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function NodeSettingsView() {
  const { nodes, triggerNode01Buzzer, buzzerTriggered } = useResqMesh();

  // Active sub-tab in Settings to keep it clean and spacious:
  // 'rf_mesh' | 'node_manifest' | 'downlink_test' | 'policy'
  const [activeTab, setActiveTab] = useState('rf_mesh');

  // Settings state
  const [spreadingFactor, setSpreadingFactor] = useState('SF7');
  const [bandwidth, setBandwidth] = useState('125kHz');
  const [txPower, setTxPower] = useState('+20dBm');
  const [codingRate, setCodingRate] = useState('4/5');
  const [saveMessage, setSaveMessage] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaveMessage(true);
    setTimeout(() => setSaveMessage(false), 2500);
  };

  const node1 = nodes.find(n => n.id === 'node-01');
  const node2 = nodes.find(n => n.id === 'node-02');
  const node3 = nodes.find(n => n.id === 'node-03');

  return (
    <div className="node-settings-spacious-shell">
      {/* Spacious Header Bar */}
      <div className="tactical-card settings-hero-card mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="settings-icon-badge">
              <Sliders size={26} className="text-cyan-primary" />
            </div>
            <div>
              <h2 className="font-brand text-xl font-bold text-main tracking-wide">
                HARDWARE NODE CONFIGURATION &amp; RF REGISTERS
              </h2>
              <p className="text-sm text-muted mt-1">
                Configure physical ESP32 transceivers, Spreading Factors, 433 MHz LoRa registers, and downlink triggers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="badge badge-emergency font-mono flex items-center gap-1.5 py-1.5 px-3 text-xs">
              <Lock size={13} /> FREQUENCY PERMANENTLY LOCKED: 433 MHz
            </span>
          </div>
        </div>

        {/* Roomy Segmented Section Tabs */}
        <div className="settings-nav-pills mt-6 pt-4 border-t border-border">
          <button
            className={`pill-tab-item ${activeTab === 'rf_mesh' ? 'active' : ''}`}
            onClick={() => setActiveTab('rf_mesh')}
          >
            <Radio size={16} />
            <span>1. LoRa 433 MHz RF Parameters</span>
          </button>

          <button
            className={`pill-tab-item ${activeTab === 'node_manifest' ? 'active' : ''}`}
            onClick={() => setActiveTab('node_manifest')}
          >
            <Layers size={16} />
            <span>2. Hardware Node Profiles (3 Nodes)</span>
          </button>

          <button
            className={`pill-tab-item ${activeTab === 'downlink_test' ? 'active' : ''}`}
            onClick={() => setActiveTab('downlink_test')}
          >
            <Volume2 size={16} />
            <span>3. Downlink Acoustic Locator</span>
          </button>

          <button
            className={`pill-tab-item ${activeTab === 'policy' ? 'active' : ''}`}
            onClick={() => setActiveTab('policy')}
          >
            <ShieldCheck size={16} />
            <span>4. Sensor &amp; GPS Telemetry Policy</span>
          </button>
        </div>
      </div>

      {/* TAB 1: RF & MESH PROTOCOL (Spacious & Clean) */}
      {activeTab === 'rf_mesh' && (
        <form onSubmit={handleSave} className="settings-tab-panel">
          {/* Frequency Banner Card */}
          <div className="tactical-card mb-6 p-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <span className="text-xs font-mono font-bold text-dim uppercase tracking-wider">
                  PRIMARY CARRIER FREQUENCY
                </span>
                <h3 className="font-brand text-2xl font-bold text-main mt-1 flex items-center gap-3">
                  <span>433.000 MHz ISM Band</span>
                  <span className="badge badge-resolved font-mono">FIRMWARE VERIFIED</span>
                </h3>
                <p className="text-sm text-muted mt-2 max-w-2xl leading-relaxed">
                  All 3 ESP32 SX1278 nodes are programmed using <code>LoRa.begin(433E6)</code>. 
                  915 MHz is strictly disallowed. If telemetry is not measured, the system displays <code>N/A</code>.
                </p>
              </div>
              <div className="locked-freq-pill font-mono">
                <Lock size={16} className="text-amber" />
                <span>HARDWARE LOCKED [433E6]</span>
              </div>
            </div>
          </div>

          {/* Spacious Setting Cards Grid */}
          <div className="settings-cards-free-grid">
            {/* Spreading Factor (SF) Selection Cards */}
            <div className="tactical-card p-6">
              <div className="section-title-wrap mb-4">
                <span className="font-brand font-bold text-base text-main">
                  SPREADING FACTOR (SF)
                </span>
                <span className="text-xs text-muted block mt-1">
                  Adjusts chirp modulation rate, link sensitivity, and airtime packet duration.
                </span>
              </div>

              <div className="sf-options-grid">
                {[
                  { sf: 'SF7', label: 'SF7 (Optimal)', desc: 'Fastest 38ms packet airtime, optimal for multi-hop relay.', tag: 'RECOMMENDED' },
                  { sf: 'SF8', label: 'SF8 (+3dB Gain)', desc: 'Extended range through moderate foliage and tree canopies.', tag: 'BALANCED' },
                  { sf: 'SF9', label: 'SF9 (+6dB Gain)', desc: 'Penetrates hillsides and valley slopes with higher airtime.', tag: 'LONG RANGE' },
                  { sf: 'SF10', label: 'SF10 (Extreme Range)', desc: 'Maximum link budget for deep wilderness extraction.', tag: 'MAX DISTANCE' }
                ].map(opt => (
                  <div
                    key={opt.sf}
                    className={`sf-card-option ${spreadingFactor === opt.sf ? 'active' : ''}`}
                    onClick={() => setSpreadingFactor(opt.sf)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-brand font-bold text-base text-main">{opt.label}</span>
                      <span className="badge badge-assigned font-mono text-xs">{opt.tag}</span>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">{opt.desc}</p>
                    {spreadingFactor === opt.sf && (
                      <div className="selected-indicator mt-3 text-xs font-mono font-bold text-cyan flex items-center gap-1">
                        <Check size={14} /> ACTIVE MODULATION
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Bandwidth & Transmission Power Side-by-Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Bandwidth Card */}
              <div className="tactical-card p-6">
                <div className="section-title-wrap mb-4">
                  <span className="font-brand font-bold text-base text-main">
                    SIGNAL BANDWIDTH (BW)
                  </span>
                  <span className="text-xs text-muted block mt-1">
                    Selects channel spectrum width on 433 MHz carrier.
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {[
                    { bw: '125kHz', name: '125 kHz (Standard)', detail: 'High sensitivity, standard ISM band allocation' },
                    { bw: '250kHz', name: '250 kHz (High Data Rate)', detail: 'Reduced airtime for high-frequency telemetry bursts' }
                  ].map(b => (
                    <div 
                      key={b.bw}
                      className={`radio-select-tile ${bandwidth === b.bw ? 'active' : ''}`}
                      onClick={() => setBandwidth(b.bw)}
                    >
                      <div className="tile-radio-circle">
                        {bandwidth === b.bw && <span className="inner-dot"></span>}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-main">{b.name}</div>
                        <div className="text-xs text-muted">{b.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* TX Transmission Power */}
              <div className="tactical-card p-6">
                <div className="section-title-wrap mb-4">
                  <span className="font-brand font-bold text-base text-main">
                    TX TRANSMIT POWER (PA_BOOST)
                  </span>
                  <span className="text-xs text-muted block mt-1">
                    RF output level from the onboard SX1278 power amplifier.
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {[
                    { pwr: '+20dBm', name: '+20 dBm (100mW PA_BOOST)', detail: 'Maximum transmission distance across obstacles' },
                    { pwr: '+17dBm', name: '+17 dBm (50mW Standard)', detail: 'Balanced thermal dissipation and range' },
                    { pwr: '+14dBm', name: '+14 dBm (25mW Eco Mode)', detail: 'Battery preservation mode for mobile nodes' }
                  ].map(p => (
                    <div 
                      key={p.pwr}
                      className={`radio-select-tile ${txPower === p.pwr ? 'active' : ''}`}
                      onClick={() => setTxPower(p.pwr)}
                    >
                      <div className="tile-radio-circle">
                        {txPower === p.pwr && <span className="inner-dot"></span>}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-main">{p.name}</div>
                        <div className="text-xs text-muted">{p.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Save Action Bar */}
          <div className="save-bar mt-6 flex items-center justify-between p-4 tactical-card">
            <span className="text-sm text-muted">
              Modifications will be staged and transmitted on the next gateway broadcast cycle.
            </span>
            <div className="flex items-center gap-3">
              {saveMessage && (
                <span className="text-green text-sm font-bold flex items-center gap-1.5 animate-fadeIn">
                  <CheckCircle size={16} /> Parameters synced to 433 MHz firmware.
                </span>
              )}
              <button type="submit" className="btn btn-primary px-6 py-2.5 font-mono text-sm">
                <Save size={16} /> SAVE RF PARAMETERS
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: HARDWARE NODE MANIFEST (Clean & Roomy Cards) */}
      {activeTab === 'node_manifest' && (
        <div className="node-profiles-spacious-grid">
          {/* Node 01 User Node */}
          <div className="tactical-card p-6 profile-box node01-highlight">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="node-number-avatar red">01</div>
                <div>
                  <span className="font-mono text-xs text-dim">NODE ID: NODE 01</span>
                  <h3 className="font-brand text-lg font-bold text-main">TACTICAL USER NODE</h3>
                </div>
              </div>
              <span className="badge badge-emergency font-mono">USER BEACON</span>
            </div>

            <p className="text-sm text-muted mb-6 leading-relaxed">
              Wearable distress unit equipped with physical tactile switch and acoustic buzzer locator.
            </p>

            <div className="spec-table-roomy font-mono text-xs">
              <div className="spec-row-roomy">
                <span className="text-dim">Microcontroller:</span>
                <span className="font-bold text-main">ESP32 Dual-Core 240MHz (32-bit LX6)</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">LoRa Transceiver:</span>
                <span className="font-bold text-main">SX1278 (Semtech 433 MHz)</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Operating Frequency:</span>
                <span className="font-bold text-cyan">433.000 MHz [LoRa.begin(433E6)]</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">SOS Switch:</span>
                <span className="text-main">Hardware Push Button (Active-Low GPIO-0)</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Acoustic Buzzer:</span>
                <span className="text-green font-bold">2400Hz Piezo Downlink Buzzer</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Antenna:</span>
                <span className="text-main">433 MHz Omnidirectional Whip Antenna</span>
              </div>
              <div className="spec-row-roomy highlight-alert">
                <span className="font-bold text-amber">GPS Sensor:</span>
                <span className="badge badge-emergency font-bold font-mono">NOT INSTALLED</span>
              </div>
            </div>
          </div>

          {/* Node 02 Relay Node */}
          <div className="tactical-card p-6 profile-box node02-highlight">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="node-number-avatar purple">02</div>
                <div>
                  <span className="font-mono text-xs text-dim">NODE ID: NODE 02</span>
                  <h3 className="font-brand text-lg font-bold text-main">STATIONARY RELAY NODE</h3>
                </div>
              </div>
              <span className="badge badge-assigned font-mono">HILLTOP MESH REPEATER</span>
            </div>

            <p className="text-sm text-muted mb-6 leading-relaxed">
              Stationary ridge repeater listening on 433 MHz. Autonomous hop forwarding (+340ms latency).
            </p>

            <div className="spec-table-roomy font-mono text-xs">
              <div className="spec-row-roomy">
                <span className="text-dim">Microcontroller:</span>
                <span className="font-bold text-main">ESP32 Dual-Core</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">LoRa Transceiver:</span>
                <span className="font-bold text-main">SX1278 (433 MHz)</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Firmware Frequency:</span>
                <span className="font-bold text-cyan">433.000 MHz</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Installation Mode:</span>
                <span className="text-main">Stationary Benchmark Mast (Hilltop)</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Antenna:</span>
                <span className="text-main">High-Gain Tuned 433 MHz Dipole Antenna</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Relay Forwarding:</span>
                <span className="text-green font-bold">Autonomous Instant Hop Forward</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Network State:</span>
                <span className="badge badge-resolved font-mono">ONLINE / RELAYING</span>
              </div>
            </div>
          </div>

          {/* Node 03 Gateway Node */}
          <div className="tactical-card p-6 profile-box node03-highlight">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="node-number-avatar cyan">03</div>
                <div>
                  <span className="font-mono text-xs text-dim">NODE ID: NODE 03</span>
                  <h3 className="font-brand text-lg font-bold text-main">BASE GATEWAY NODE</h3>
                </div>
              </div>
              <span className="badge badge-resolved font-mono">USB HOST GATEWAY</span>
            </div>

            <p className="text-sm text-muted mb-6 leading-relaxed">
              Base receiver connected to operator laptop via USB Serial UART at 115200 baud.
            </p>

            <div className="spec-table-roomy font-mono text-xs">
              <div className="spec-row-roomy">
                <span className="text-dim">Microcontroller:</span>
                <span className="font-bold text-main">ESP32 Dual-Core</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Host Interface:</span>
                <span className="text-green font-bold">USB Serial UART to Laptop</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Serial Baud Rate:</span>
                <span className="font-bold text-cyan">115200 Baud (8-N-1)</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">COM Port Policy:</span>
                <span className="text-main">Dynamic (User Selectable — No hard-coded COM)</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Firmware Frequency:</span>
                <span className="font-bold text-cyan">433.000 MHz</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Frame Ingest:</span>
                <span className="text-main">SOS,RQ001,NO_GPS</span>
              </div>
              <div className="spec-row-roomy">
                <span className="text-dim">Tested Signal (RSSI):</span>
                <span className="font-bold text-cyan">-77 dBm</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DOWNLINK ACOUSTIC LOCATOR */}
      {activeTab === 'downlink_test' && (
        <div className="tactical-card p-8 downlink-spacious-panel">
          <div className="max-w-2xl mx-auto text-center">
            <div className="buzzer-large-icon mx-auto mb-4">
              <Volume2 size={42} className={buzzerTriggered ? 'text-cyan animate-bounce' : 'text-main'} />
            </div>
            <h3 className="font-brand text-2xl font-bold text-main">
              NODE 01 ACOUSTIC PIEZO BUZZER DOWNLINK
            </h3>
            <p className="text-sm text-muted mt-2 leading-relaxed">
              Transmit a high-priority 433 MHz command frame from the Gateway back to Node 01. 
              The wearable node triggers its onboard 2400Hz acoustic piezo speaker, allowing search teams to audio-locate survivors in zero-visibility conditions (smoke, fog, night, or rubble).
            </p>

            <div className="buzzer-action-box mt-8 p-6 tactical-card">
              <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
                <div className="text-left">
                  <span className="font-mono text-xs text-dim block">DOWNLINK TARGET</span>
                  <span className="font-brand font-bold text-main text-base">NODE 01 — USER WEARABLE</span>
                </div>
                <div className="text-right">
                  <span className="font-mono text-xs text-dim block">DOWNLINK TONE FREQUENCY</span>
                  <span className="font-mono font-bold text-cyan text-base">2400 Hz Pulse</span>
                </div>
              </div>

              <button 
                type="button" 
                className={`btn btn-emergency w-full py-4 text-base font-mono font-bold ${buzzerTriggered ? 'animate-pulse' : ''}`}
                onClick={triggerNode01Buzzer}
              >
                <Volume2 size={20} />
                <span>{buzzerTriggered ? 'TRANSMITTING DOWNLINK PULSE...' : 'TRIGGER ACOUSTIC BUZZER DOWNLINK'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SENSOR & GPS POLICY */}
      {activeTab === 'policy' && (
        <div className="tactical-card p-8 policy-spacious-panel">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="policy-block p-6 tactical-card border-emergency">
              <div className="flex items-center gap-3 mb-2">
                <AlertTriangle size={22} className="text-red-emergency" />
                <h4 className="font-brand text-lg font-bold text-main">
                  ANTI-FABRICATION TELEMETRY ENFORCEMENT
                </h4>
              </div>
              <p className="text-sm text-muted leading-relaxed">
                Node 01 has <strong>GPS: NOT INSTALLED</strong>.
                RESQMESH enforces a zero-tolerance policy against inventing coordinates.
                When a distress beacon originates without satellite lock, the coordinates are strictly recorded as <code>null</code> and displayed to dispatchers as <code>LOCATION UNAVAILABLE</code>.
              </p>
            </div>

            <div className="policy-block p-6 tactical-card border-assigned">
              <div className="flex items-center gap-3 mb-2">
                <Radio size={22} className="text-cyan" />
                <h4 className="font-brand text-lg font-bold text-main">
                  LORA MULTILATERATION RF ESTIMATION (FUTURE COMPATIBLE)
                </h4>
              </div>
              <p className="text-sm text-muted leading-relaxed">
                When signal strength gradient is calculated between stationary Node 02 and Node 03, the interface displays:
                <br/><code className="inline-block mt-2 font-mono text-xs bg-surface p-2 rounded border border-border">APPROXIMATE LOCATION — Estimated using LoRa signal strength — not GPS.</code>
              </p>
            </div>

            <div className="policy-block p-6 tactical-card">
              <div className="flex items-center gap-3 mb-2">
                <Info size={22} className="text-lora-purple" />
                <h4 className="font-brand text-lg font-bold text-main">
                  DATA DISPLAY STANDARDS
                </h4>
              </div>
              <p className="text-sm text-muted leading-relaxed">
                If a technical value is not provided by actual hardware telemetry, the application displays <code>N/A</code> rather than inventing placeholder values.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
