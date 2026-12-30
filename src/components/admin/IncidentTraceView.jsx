import React, { useState } from 'react';
import { 
  Radio, 
  Cpu, 
  Terminal, 
  Laptop, 
  ShieldAlert, 
  CheckCircle2, 
  Layers, 
  Clock, 
  ArrowDown, 
  Play, 
  Copy, 
  Check, 
  FileCode,
  Volume2
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function IncidentTraceView() {
  const { triggerNode01Buzzer, buzzerTriggered, injectHardwarePacket } = useResqMesh();
  const [copiedHex, setCopiedHex] = useState(false);
  const [activeStepHover, setActiveStepHover] = useState(null);

  const handleCopyHex = () => {
    navigator.clipboard.writeText('53 4F 53 2C 52 51 30 30 31 2C 4E 4F 5F 47 50 53');
    setCopiedHex(true);
    setTimeout(() => setCopiedHex(false), 2000);
  };

  const TRACE_STEPS = [
    {
      stepNumber: 1,
      title: 'Physical SOS Trigger',
      subtitle: 'TACTILE EMERGENCY PUSH BUTTON',
      node: 'User Hardware Switch (Node 01)',
      status: 'CONFIRMED',
      timestamp: 'T+0.000s',
      color: 'var(--red-emergency)',
      details: [
        'Hardware mechanical switch pressed (Active-Low on ESP32 GPIO-0).',
        'Hardware debouncing verified (>1500ms continuous hold).',
        'Deep sleep wake cycle triggered in 12ms.'
      ],
      telemetry: {
        pin: 'GPIO 0',
        triggerType: 'Tactile Push Button',
        interrupt: 'FALLING_EDGE'
      }
    },
    {
      stepNumber: 2,
      title: 'NODE 01 — USER NODE',
      subtitle: 'SOS TRANSMITTED',
      node: 'ESP32 + LoRa SX1278 (433 MHz)',
      status: 'TRANSMITTED',
      timestamp: 'T+0.038s (+38ms)',
      color: 'var(--cyan-primary)',
      details: [
        'LoRa packet assembled: SOS,RQ001,NO_GPS',
        'Radio initialized with firmware config: LoRa.begin(433E6)',
        'Carrier frequency: 433 MHz ISM Band.',
        'GPS module status: NOT INSTALLED — Location transmitted as NO_GPS.'
      ],
      telemetry: {
        frequency: '433.000 MHz',
        packetSize: '16 Bytes',
        txPower: '+20 dBm (PA_BOOST)',
        sf: 'SF7 / BW 125kHz / CR 4/5'
      }
    },
    {
      stepNumber: 3,
      title: 'NODE 02 — RELAY NODE',
      subtitle: 'PACKET RECEIVED & FORWARDED',
      node: 'Stationary Hilltop Repeater',
      status: 'RELAYED',
      timestamp: 'T+0.378s (+340ms)',
      color: 'var(--lora-purple)',
      details: [
        'Ingress packet received on 433 MHz.',
        'Preamble and CRC validated (0x9F4C Match).',
        'Hop count incremented, packet immediately re-transmitted over 433 MHz.',
        'Relay latency: 340ms.'
      ],
      telemetry: {
        ingressRssi: '-68 dBm',
        ingressSnr: '+7.8 dB',
        relayMode: 'Instant Mesh Forward',
        frequency: '433 MHz'
      }
    },
    {
      stepNumber: 4,
      title: 'NODE 03 — GATEWAY NODE',
      subtitle: 'PACKET RECEIVED',
      node: 'Base Station Receiver',
      status: 'INGESTED',
      timestamp: 'T+0.558s (+180ms)',
      color: 'var(--cyan-primary)',
      details: [
        'Packet captured by Gateway antenna on 433 MHz.',
        'Measured RSSI: -77 dBm.',
        'Transferred across internal bridge to USB Serial controller.'
      ],
      telemetry: {
        downlinkRssi: '-77 dBm',
        frequency: '433 MHz',
        snr: 'N/A',
        crcCheck: 'PASSED'
      }
    },
    {
      stepNumber: 5,
      title: 'GATEWAY LAPTOP',
      subtitle: 'PACKET INGESTED VIA USB SERIAL',
      node: 'Operator Laptop (COM Port @ 115200 Baud)',
      status: 'SERIAL DECODED',
      timestamp: 'T+0.592s (+34ms)',
      color: 'var(--green-online)',
      details: [
        'Read from USB Serial UART at 115200 baud.',
        'Raw serial stream recorded: MESSAGE RECEIVED AT GATEWAY',
        'Data line parsed: SOS,RQ001,NO_GPS',
        'Signal line parsed: RSSI: -77 dBm'
      ],
      telemetry: {
        baudRate: '115200',
        portType: 'USB Serial (CP2102/CH340)',
        bufferLoss: '0 Packets'
      }
    },
    {
      stepNumber: 6,
      title: 'RESQMESH COMMAND CENTER',
      subtitle: 'EMERGENCY CREATED',
      node: 'Tactical Command Matrix Core',
      status: 'DISPATCH ACTIVE',
      timestamp: 'T+0.612s (+20ms)',
      color: 'var(--red-emergency)',
      details: [
        'Emergency incident RQ001 instantiated in triage queue.',
        'Emergency Type set to GENERAL SOS.',
        'Location flagged: LOCATION UNAVAILABLE (strict anti-fabrication policy).',
        'Auditory siren dispatched to command console; responders alerted.'
      ],
      telemetry: {
        incidentId: 'RQ001',
        source: 'HARDWARE',
        endToEndLatency: '612 ms',
        deliveryStatus: '100% RELIABILITY'
      }
    }
  ];

  return (
    <div className="incident-trace-view">
      {/* Header */}
      <div className="trace-header-card">
        <div className="trace-title-area">
          <div className="flex items-center gap-3">
            <Radio className="text-cyan animate-pulse" size={24} />
            <div>
              <h2 className="font-brand text-xl font-bold text-white tracking-wide">
                HARDWARE EVENT TRACE // RQ001
              </h2>
              <p className="text-xs text-muted">
                Physical button press propagation from wearable Node 01 across 433 MHz LoRa relay into Gateway Node 03.
              </p>
            </div>
          </div>

          <div className="trace-action-bar">
            {/* Downlink Buzzer trigger */}
            <button 
              className={`btn btn-secondary font-mono text-xs ${buzzerTriggered ? 'border-cyan' : ''}`}
              onClick={triggerNode01Buzzer}
              title="Transmit acoustic beacon command back to Node 01"
            >
              <Volume2 size={14} className={buzzerTriggered ? 'text-cyan animate-bounce' : ''} />
              {buzzerTriggered ? 'BUZZER DOWNLINK SENT' : 'TRIGGER NODE 01 BUZZER'}
            </button>

            {/* Replay Hardware Test */}
            <button 
              className="btn btn-outline-cyan font-mono text-xs"
              onClick={() => injectHardwarePacket('SOS,RQ001,NO_GPS', '-77 dBm')}
            >
              <Play size={14} /> REPLAY HARDWARE EVENT
            </button>
          </div>
        </div>

        {/* Quick summary strip */}
        <div className="trace-summary-strip">
          <div className="summary-pill font-mono">
            <span className="pill-name">INCIDENT:</span>
            <span className="pill-val text-white font-bold">RQ001</span>
          </div>
          <div className="summary-pill font-mono">
            <span className="pill-name">FREQUENCY:</span>
            <span className="pill-val text-cyan font-bold">433 MHz</span>
          </div>
          <div className="summary-pill font-mono">
            <span className="pill-name">GATEWAY RSSI:</span>
            <span className="pill-val text-cyan font-bold">-77 dBm</span>
          </div>
          <div className="summary-pill font-mono">
            <span className="pill-name">HOPS:</span>
            <span className="pill-val text-lora-purple font-bold">2 Hops (3 Nodes)</span>
          </div>
          <div className="summary-pill font-mono">
            <span className="pill-name">TOTAL LATENCY:</span>
            <span className="pill-val text-green font-bold">~612 ms</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Vertical Timeline + Packet Inspector */}
      <div className="trace-layout-grid">
        {/* Left: Clear Vertical Timeline */}
        <div className="vertical-timeline-card">
          <div className="timeline-title-row">
            <Layers size={16} className="text-cyan" />
            <h3 className="font-brand font-bold text-sm tracking-wide">
              END-TO-END PROPAGATION TIMELINE
            </h3>
          </div>

          <div className="timeline-stream">
            {TRACE_STEPS.map((step, idx) => (
              <div 
                key={step.stepNumber} 
                className={`timeline-step-item ${activeStepHover === step.stepNumber ? 'hovered' : ''}`}
                onMouseEnter={() => setActiveStepHover(step.stepNumber)}
                onMouseLeave={() => setActiveStepHover(null)}
              >
                {/* Node marker circle */}
                <div className="step-marker-col">
                  <div className="step-circle-badge" style={{ borderColor: step.color, color: step.color }}>
                    {step.stepNumber}
                  </div>
                  {idx < TRACE_STEPS.length - 1 && (
                    <div className="step-connector-line"></div>
                  )}
                </div>

                {/* Step content card */}
                <div className="step-content-card">
                  <div className="step-head">
                    <div>
                      <div className="step-number-tag font-mono">STEP 0{step.stepNumber}</div>
                      <h4 className="step-title font-brand">{step.title}</h4>
                      <div className="step-subtitle font-mono text-dim">{step.subtitle}</div>
                    </div>
                    <div className="step-head-right">
                      <span className="step-time font-mono">{step.timestamp}</span>
                      <span className="badge badge-assigned font-mono mt-1">{step.status}</span>
                    </div>
                  </div>

                  <div className="step-node-sub text-xs text-muted mt-2">
                    Executing Hardware: <strong className="text-white">{step.node}</strong>
                  </div>

                  {/* Bullet details */}
                  <ul className="step-bullet-list mt-2">
                    {step.details.map((bullet, bIdx) => (
                      <li key={bIdx} className="bullet-item">
                        {bullet}
                      </li>
                    ))}
                  </ul>

                  {/* Telemetry pill tags */}
                  <div className="step-telemetry-strip mt-3">
                    {Object.entries(step.telemetry).map(([k, v]) => (
                      <div key={k} className="telem-tag font-mono">
                        <span className="telem-k">{k}:</span>
                        <span className="telem-v">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live Packet Frame Decoder & Serial Monitor */}
        <div className="trace-inspector-col">
          {/* Serial Monitor Capture Box */}
          <div className="tactical-card">
            <div className="tactical-header">
              <span className="tactical-title">
                <Terminal size={16} className="text-green" />
                GATEWAY SERIAL MONITOR (115200 BAUD)
              </span>
              <span className="badge badge-resolved font-mono">CAPTURED</span>
            </div>

            <div className="serial-terminal-window font-mono text-xs">
              <div className="terminal-line text-dim">--- GATEWAY UART LOG (PORT: USB SERIAL) ---</div>
              <div className="terminal-line text-cyan">[10:42:18.660] LoRa.begin(433E6) INITIALIZED (433.00 MHz)</div>
              <div className="terminal-line text-dim">[10:42:18.665] Gateway listening for incoming mesh frames...</div>
              <div className="terminal-line text-amber">[10:42:19.005] PACKET DETECTED ON 433 MHz</div>
              <div className="terminal-line text-white font-bold bg-card p-1 my-1 border border-border">
                MESSAGE RECEIVED AT GATEWAY<br/>
                Data: SOS,RQ001,NO_GPS<br/>
                RSSI: -77 dBm
              </div>
              <div className="terminal-line text-green">[10:42:19.012] Checksum validated (CRC 0x9F4C). Ingesting to RESQMESH...</div>
            </div>
          </div>

          {/* Decoded Frame Breakdown */}
          <div className="tactical-card mt-4">
            <div className="tactical-header">
              <span className="tactical-title">
                <FileCode size={16} className="text-cyan" />
                PACKET FRAME DISSECTION
              </span>
              <button 
                className="btn btn-secondary btn-sm font-mono"
                onClick={handleCopyHex}
              >
                {copiedHex ? <Check size={12} className="text-green" /> : <Copy size={12} />}
                {copiedHex ? 'COPIED' : 'COPY HEX'}
              </button>
            </div>

            <div className="packet-hex-box font-mono text-xs">
              <span className="hex-byte text-cyan">53 4F 53</span>
              <span className="hex-sep">,</span>
              <span className="hex-byte text-amber">52 51 30 30 31</span>
              <span className="hex-sep">,</span>
              <span className="hex-byte text-red-emergency">4E 4F 5F 47 50 53</span>
            </div>

            <div className="frame-fields-breakdown font-mono text-xs mt-3">
              <div className="frame-row">
                <span className="frame-label text-cyan">COMMAND HEADER:</span>
                <span className="frame-val text-white">SOS (Emergency Broadcast)</span>
              </div>
              <div className="frame-row">
                <span className="frame-label text-amber">REQUEST ID:</span>
                <span className="frame-val text-white">RQ001</span>
              </div>
              <div className="frame-row">
                <span className="frame-label text-red-emergency">LOCATION PAYLOAD:</span>
                <span className="frame-val text-white">NO_GPS (Sensors Not Installed)</span>
              </div>
              <div className="frame-row">
                <span className="frame-label text-lora-purple">RF FREQUENCY:</span>
                <span className="frame-val text-white">433.000 MHz (SX1278)</span>
              </div>
              <div className="frame-row">
                <span className="frame-label text-green">SIGNAL FIDELITY:</span>
                <span className="frame-val text-white">RSSI: -77 dBm | SNR: N/A</span>
              </div>
            </div>
          </div>

          {/* Node 01 Downlink Buzzer status banner */}
          <div className="tactical-card mt-4 border-cyan">
            <div className="flex items-center gap-3">
              <Volume2 size={24} className="text-cyan" />
              <div>
                <div className="font-brand font-bold text-sm text-white">
                  NODE 01 DOWNLINK CONTROLLER
                </div>
                <div className="text-xs text-muted mt-1">
                  Enables command operators to sound the 2400Hz acoustic piezo buzzer on the wearable Node 01 to assist rescue search teams in zero-visibility conditions.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
