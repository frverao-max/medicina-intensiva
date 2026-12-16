import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, AlertTriangle, Heart, Wind } from 'lucide-react';

// ============================================================================
// 1. SIMULADOR DE VENTILACIÓN MECÁNICA (CURVAS EN TIEMPO REAL)
// ============================================================================
export const VentilatorSimulator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'VCV' | 'PCV'>('VCV');
  const [vt, setVt] = useState(420); // mL
  const [rr, setRr] = useState(18); // rpm
  const [peep, setPeep] = useState(10); // cmH2O
  const [fio2, setFio2] = useState(50); // %
  const [ti, setTi] = useState(1.0); // s
  const [compliance, setCompliance] = useState(45); // mL/cmH2O
  const [resistance, setResistance] = useState(10); // cmH2O/L/s
  const [drivingPcv, setDrivingPcv] = useState(14); // cmH2O in PCV

  const applyPreset = (preset: 'normal' | 'sdra' | 'epoc' | 'asma') => {
    if (preset === 'normal') {
      setMode('VCV'); setVt(460); setRr(14); setPeep(5); setFio2(30); setTi(1.0); setCompliance(65); setResistance(8);
    } else if (preset === 'sdra') {
      setMode('VCV'); setVt(380); setRr(24); setPeep(14); setFio2(80); setTi(0.9); setCompliance(26); setResistance(12);
    } else if (preset === 'epoc') {
      setMode('VCV'); setVt(440); setRr(16); setPeep(6); setFio2(40); setTi(0.8); setCompliance(70); setResistance(22);
    } else if (preset === 'asma') {
      setMode('PCV'); setDrivingPcv(16); setRr(12); setPeep(5); setFio2(50); setTi(0.9); setCompliance(55); setResistance(30);
    }
  };

  const metrics = useMemo(() => {
    const cycle = 60 / rr;
    const te = Math.max(0.3, cycle - ti);
    const tau = (resistance * compliance) / 1000; // seconds
    const effectiveVt =
      mode === 'VCV'
        ? vt
        : Math.round(drivingPcv * compliance * (1 - Math.exp(-ti / Math.max(0.15, tau))));

    // Auto-PEEP estimation if Te < 3*tau
    const residualFraction = Math.exp(-te / Math.max(0.15, tau));
    const autoPeep = residualFraction > 0.05 ? +((effectiveVt / compliance) * residualFraction * 0.85).toFixed(1) : 0;
    const totalPeep = +(peep + autoPeep).toFixed(1);
    const dp = +(effectiveVt / compliance).toFixed(1);
    const pplat = +(totalPeep + dp).toFixed(1);
    const flowLs = (effectiveVt / 1000) / ti;
    const ppeak = mode === 'VCV' ? +(pplat + flowLs * resistance).toFixed(1) : +(peep + drivingPcv).toFixed(1);
    const mv = +((effectiveVt * rr) / 1000).toFixed(1);
    const ieRatio = te >= ti ? `1 : ${(te / ti).toFixed(1)}` : `${(ti / te).toFixed(1)} : 1`;
    // Gattinoni simplified mechanical power (J/min)
    const power = +(0.098 * rr * (effectiveVt / 1000) * (ppeak - 0.5 * dp)).toFixed(1);
    return { effectiveVt, ppeak, pplat, dp, autoPeep, totalPeep, mv, ieRatio, power, cycle, te, tau };
  }, [mode, vt, rr, peep, ti, compliance, resistance, drivingPcv]);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const elapsed = (now - start) / 1000;

      ctx.fillStyle = '#091119';
      ctx.fillRect(0, 0, w, h);

      const tracks = [
        { label: 'PRESIÓN (cmH₂O)', color: '#f59e0b', top: 12, height: 100, min: 0, max: 45 },
        { label: 'FLUJO (L/min)', color: '#38bdf8', top: 124, height: 100, min: -60, max: 60 },
        { label: 'VOLUMEN (mL)', color: '#4ade80', top: 236, height: 100, min: 0, max: 700 }
      ];

      const windowSec = 10;

      tracks.forEach((tr) => {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = 1;
        ctx.strokeRect(8, tr.top, w - 16, tr.height);
        // Zero / baseline
        const zeroY = tr.top + tr.height - ((0 - tr.min) / (tr.max - tr.min)) * tr.height;
        ctx.beginPath();
        ctx.moveTo(8, zeroY);
        ctx.lineTo(w - 8, zeroY);
        ctx.stroke();

        ctx.fillStyle = tr.color;
        ctx.font = '600 11px JetBrains Mono, monospace';
        ctx.fillText(tr.label, 16, tr.top + 16);
      });

      const sampleAt = (tSec: number) => {
        const phase = ((tSec % metrics.cycle) + metrics.cycle) % metrics.cycle;
        const tau = Math.max(0.15, metrics.tau);
        let p = peep;
        let flow = 0;
        let vol = 0;

        if (phase < ti) {
          if (mode === 'VCV') {
            const frac = phase / ti;
            vol = metrics.effectiveVt * frac;
            flow = (metrics.effectiveVt / 1000 / ti) * 60;
            p = metrics.totalPeep + vol / compliance + (flow / 60) * resistance;
          } else {
            const expFactor = 1 - Math.exp(-phase / tau);
            vol = drivingPcv * compliance * expFactor;
            flow = ((drivingPcv / resistance) * Math.exp(-phase / tau)) * 60;
            p = peep + drivingPcv;
          }
        } else {
          const ePhase = phase - ti;
          const decay = Math.exp(-ePhase / tau);
          vol = metrics.effectiveVt * decay;
          flow = -((metrics.effectiveVt / 1000) / tau) * decay * 60;
          p = peep + (metrics.totalPeep - peep) * decay;
        }
        return { p, flow, vol };
      };

      const plotCurve = (
        trackIdx: number,
        extract: (s: { p: number; flow: number; vol: number }) => number
      ) => {
        const tr = tracks[trackIdx];
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        const plotW = w - 20;
        for (let px = 0; px <= plotW; px += 2) {
          const t = elapsed - windowSec + (px / plotW) * windowSec;
          const val = Math.max(tr.min, Math.min(tr.max, extract(sampleAt(t))));
          const y = tr.top + tr.height - ((val - tr.min) / (tr.max - tr.min)) * tr.height;
          if (px === 0) ctx.moveTo(10 + px, y);
          else ctx.lineTo(10 + px, y);
        }
        ctx.stroke();
      };

      plotCurve(0, (s) => s.p);
      plotCurve(1, (s) => s.flow);
      plotCurve(2, (s) => s.vol);

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [metrics, mode, peep, ti, compliance, resistance, drivingPcv]);

  const alerts: string[] = [];
  if (metrics.pplat > 30) alerts.push('Pplat > 30 cmH₂O: riesgo de barotrauma / sobredistensión.');
  if (metrics.dp > 15) alerts.push('Driving Pressure > 15 cmH₂O: reducir Vt o evaluar reclutabilidad.');
  if (metrics.autoPeep >= 2) alerts.push(`Auto-PEEP detectada (${metrics.autoPeep} cmH₂O): disminuir FR o acortar Ti.`);
  if (metrics.power > 17) alerts.push(`Mechanical Power elevado (${metrics.power} J/min).`);

  return (
    <div className="sim-container">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>Escenarios UCI:</span>
        <button type="button" className="btn btn-sm" onClick={() => applyPreset('normal')}>Pulmón Normal</button>
        <button type="button" className="btn btn-sm" onClick={() => applyPreset('sdra')}>SDRA Severo</button>
        <button type="button" className="btn btn-sm" onClick={() => applyPreset('epoc')}>EPOC + Auto-PEEP</button>
        <button type="button" className="btn btn-sm" onClick={() => applyPreset('asma')}>Status Asthmaticus</button>
      </div>

      <div className="sim-grid">
        <div className="sim-screen">
          <div className="sim-kpi-row" style={{ marginBottom: 12 }}>
            <div className="sim-kpi">
              <div className="sim-kpi-label">Ppeak</div>
              <div className="sim-kpi-value" style={{ color: metrics.ppeak > 35 ? '#f87171' : '#f59e0b' }}>
                {metrics.ppeak}
              </div>
            </div>
            <div className="sim-kpi">
              <div className="sim-kpi-label">Pplat</div>
              <div className="sim-kpi-value" style={{ color: metrics.pplat > 30 ? '#f87171' : '#fbbf24' }}>
                {metrics.pplat}
              </div>
            </div>
            <div className="sim-kpi">
              <div className="sim-kpi-label">Driving P (ΔP)</div>
              <div className="sim-kpi-value" style={{ color: metrics.dp > 15 ? '#f87171' : '#38bdf8' }}>
                {metrics.dp}
              </div>
            </div>
            <div className="sim-kpi">
              <div className="sim-kpi-label">Auto-PEEP</div>
              <div className="sim-kpi-value" style={{ color: metrics.autoPeep >= 2 ? '#f87171' : '#4ade80' }}>
                {metrics.autoPeep}
              </div>
            </div>
            <div className="sim-kpi">
              <div className="sim-kpi-label">VM (L/min)</div>
              <div className="sim-kpi-value" style={{ color: '#4ade80' }}>{metrics.mv}</div>
            </div>
            <div className="sim-kpi">
              <div className="sim-kpi-label">Power (J/m)</div>
              <div className="sim-kpi-value" style={{ color: metrics.power > 17 ? '#f87171' : '#e2f1ff' }}>
                {metrics.power}
              </div>
            </div>
          </div>

          <canvas ref={canvasRef} width={660} height={350} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8 }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: '#94a3b8' }}>
            <span>Modo: <strong>{mode}</strong> · Vt efectivo: <strong>{metrics.effectiveVt} mL</strong></span>
            <span>I:E = <strong>{metrics.ieRatio}</strong> · τ = <strong>{metrics.tau.toFixed(2)}s</strong> · FiO₂ {fio2}%</span>
          </div>
        </div>

        <div className="sim-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Wind size={16} /> Parámetros Ventilador y Mecánica
            </strong>
            <div className="segmented">
              <button type="button" className={`segmented-btn ${mode === 'VCV' ? 'active' : ''}`} onClick={() => setMode('VCV')}>VCV</button>
              <button type="button" className={`segmented-btn ${mode === 'PCV' ? 'active' : ''}`} onClick={() => setMode('PCV')}>PCV</button>
            </div>
          </div>

          {mode === 'VCV' ? (
            <div className="sim-slider-row">
              <div className="sim-slider-head"><span>Volumen Corriente (Vt)</span><strong>{vt} mL</strong></div>
              <input type="range" min={250} max={700} step={10} value={vt} onChange={(e) => setVt(Number(e.target.value))} />
            </div>
          ) : (
            <div className="sim-slider-row">
              <div className="sim-slider-head"><span>Presión Control (ΔP sobre PEEP)</span><strong>{drivingPcv} cmH₂O</strong></div>
              <input type="range" min={8} max={28} step={1} value={drivingPcv} onChange={(e) => setDrivingPcv(Number(e.target.value))} />
            </div>
          )}

          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Frecuencia Respiratoria (FR)</span><strong>{rr} rpm</strong></div>
            <input type="range" min={8} max={35} value={rr} onChange={(e) => setRr(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>PEEP programada</span><strong>{peep} cmH₂O</strong></div>
            <input type="range" min={0} max={22} value={peep} onChange={(e) => setPeep(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Tiempo Inspiratorio (Ti)</span><strong>{ti.toFixed(1)} s</strong></div>
            <input type="range" min={0.5} max={2.0} step={0.1} value={ti} onChange={(e) => setTi(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>FiO₂</span><strong>{fio2}%</strong></div>
            <input type="range" min={21} max={100} step={5} value={fio2} onChange={(e) => setFio2(Number(e.target.value))} />
          </div>

          <hr style={{ width: '100%', border: 'none', borderTop: '1px solid var(--border-subtle)' }} />

          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Compliance Pulmonar (C_rs)</span><strong>{compliance} mL/cmH₂O</strong></div>
            <input type="range" min={15} max={90} value={compliance} onChange={(e) => setCompliance(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Resistencia Vía Aérea (R_aw)</span><strong>{resistance} cmH₂O/L/s</strong></div>
            <input type="range" min={5} max={38} value={resistance} onChange={(e) => setResistance(Number(e.target.value))} />
          </div>

          {alerts.length > 0 && (
            <div style={{ background: 'var(--danger-soft)', color: 'var(--danger)', padding: 10, borderRadius: 8, fontSize: 12 }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <AlertTriangle size={14} /> Alertas de Protección Pulmonar
              </strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                {alerts.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. SIMULADOR DE ECOCARDIOGRAFÍA / POCUS CRÍTICO
// ============================================================================
export const EchoPocusSimulator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [windowView, setWindowView] = useState<'PLAX' | 'PSAX' | 'A4C' | 'IVC'>('PSAX');
  const [fevi, setFevi] = useState(60);
  const [hr, setHr] = useState(78);
  const [rvDilation, setRvDilation] = useState(15); // 0-100
  const [effusion, setEffusion] = useState(0); // 0-100
  const [ivcCollapse, setIvcCollapse] = useState(35); // %
  const [vti, setVti] = useState(20); // cm

  const applyPreset = (p: 'normal' | 'cardiogenic' | 'tamponade' | 'tep' | 'hypovolemia') => {
    if (p === 'normal') { setFevi(62); setHr(74); setRvDilation(15); setEffusion(0); setIvcCollapse(35); setVti(20); }
    if (p === 'cardiogenic') { setWindowView('A4C'); setFevi(20); setHr(114); setRvDilation(35); setEffusion(10); setIvcCollapse(8); setVti(10); }
    if (p === 'tamponade') { setWindowView('PLAX'); setFevi(58); setHr(128); setRvDilation(20); setEffusion(88); setIvcCollapse(5); setVti(11); }
    if (p === 'tep') { setWindowView('PSAX'); setFevi(55); setHr(122); setRvDilation(90); setEffusion(5); setIvcCollapse(10); setVti(12); }
    if (p === 'hypovolemia') { setWindowView('IVC'); setFevi(78); setHr(126); setRvDilation(5); setEffusion(0); setIvcCollapse(82); setVti(13); }
  };

  // Stroke Volume = pi * (LVOT/2)^2 * VTI (assuming LVOT 2.0 cm -> area 3.14 cm2)
  const sv = Math.round(3.1416 * vti);
  const co = +((sv * hr) / 1000).toFixed(1);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const t = (now - start) / 1000;
      const beatPhase = (t * (hr / 60)) % 1;
      // Systolic contraction envelope
      const systole = beatPhase < 0.35 ? Math.sin((beatPhase / 0.35) * Math.PI) : 0;
      const contract = (fevi / 100) * 0.42 * systole;

      ctx.fillStyle = '#03060a';
      ctx.fillRect(0, 0, w, h);

      // Ultrasound sector clip
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w / 2, 18);
      ctx.arc(w / 2, 18, h - 28, Math.PI * 0.24, Math.PI * 0.76);
      ctx.closePath();
      ctx.clip();

      const grad = ctx.createRadialGradient(w / 2, 18, 12, w / 2, 18, h - 20);
      grad.addColorStop(0, '#1e293b');
      grad.addColorStop(0.6, '#0f172a');
      grad.addColorStop(1, '#04070c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle ultrasound speckle rings
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.06)';
      for (let r = 60; r < h; r += 48) {
        ctx.beginPath();
        ctx.arc(w / 2, 18, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      const cx = w / 2;
      const cy = h * 0.56;

      // Pericardial effusion anechoic halo
      if (effusion > 5 && windowView !== 'IVC') {
        ctx.fillStyle = '#010204';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 125 + effusion * 0.35, 102 + effusion * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      if (windowView === 'PSAX') {
        // LV donut + D-sign flattening when RV dilated
        const outerR = 78 * (1 - contract * 0.25);
        const innerR = 46 * (1 - contract * 0.75);
        const dFlat = (rvDilation / 100) * 24;

        // RV crescent on left/anterior
        ctx.fillStyle = '#060a10';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(cx - 58 - rvDilation * 0.16, cy - 34, 34 + rvDilation * 0.34, 48 + rvDilation * 0.22, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // LV myocardium
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(cx + 18, cy + 8, outerR - dFlat * 0.3, outerR, 0, 0, Math.PI * 2);
        ctx.fill();

        // LV cavity (flattens septal wall into D-shape)
        ctx.fillStyle = '#05080d';
        ctx.beginPath();
        ctx.ellipse(cx + 18 + dFlat * 0.35, cy + 8, Math.max(10, innerR - dFlat * 0.55), innerR, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 12px JetBrains Mono, monospace';
        ctx.fillText('VI', cx + 14, cy + 12);
        ctx.fillText('VD', cx - 68, cy - 32);
      } else if (windowView === 'PLAX') {
        // RV anterior, LV long cavity, LA, Aorta
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 6;
        // LV walls
        const cavityH = 44 * (1 - contract * 0.75);
        ctx.fillStyle = '#05080d';
        ctx.beginPath();
        ctx.ellipse(cx - 32, cy + 12, 86, cavityH, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Aortic root + LA
        ctx.beginPath();
        ctx.ellipse(cx + 68, cy + 28, 36, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.rect(cx + 42, cy - 34, 72, 28);
        ctx.fill();
        ctx.stroke();

        // RV outflow anterior (collapses in tamponade)
        const rvH = Math.max(8, (28 + rvDilation * 0.22) * (1 - (effusion / 120) * (1 - systole)));
        ctx.beginPath();
        ctx.ellipse(cx - 10, cy - 58, 76, rvH, -0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 12px JetBrains Mono, monospace';
        ctx.fillText('VI', cx - 42, cy + 16);
        ctx.fillText('AI', cx + 62, cy + 32);
        ctx.fillText('Ao', cx + 68, cy - 16);
        ctx.fillText('VD', cx - 18, cy - 54);
      } else if (windowView === 'A4C') {
        const lvW = 40 * (1 - contract * 0.65);
        const rvW = 30 + rvDilation * 0.28;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 5;
        ctx.fillStyle = '#05080d';

        // LV (right side of screen in cardiac orientation)
        ctx.beginPath();
        ctx.ellipse(cx + 42, cy - 28, lvW, 66 * (1 - contract * 0.22), 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // LA
        ctx.beginPath();
        ctx.ellipse(cx + 46, cy + 64, 34, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // RV
        ctx.beginPath();
        ctx.ellipse(cx - 38, cy - 24, rvW, 60, -0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // RA
        ctx.beginPath();
        ctx.ellipse(cx - 42, cy + 62, 30 + rvDilation * 0.14, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 12px JetBrains Mono, monospace';
        ctx.fillText('VI', cx + 36, cy - 24);
        ctx.fillText('VD', cx - 46, cy - 24);
        ctx.fillText('AI', cx + 40, cy + 68);
        ctx.fillText('AD', cx - 48, cy + 68);
      } else {
        // Subcostal IVC with respiratory collapse cycle
        const resp = (Math.sin(t * 1.6) + 1) / 2; // 0..1
        const maxDiam = 22 + (100 - ivcCollapse) * 0.28;
        const curDiam = maxDiam * (1 - (ivcCollapse / 100) * resp);

        // Liver parenchyma
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, 70, w, 240);

        // IVC lumen entering RA
        ctx.fillStyle = '#03060a';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.rect(cx - 150, cy - curDiam / 2, 230, curDiam);
        ctx.fill();
        ctx.stroke();

        // Right atrium
        ctx.beginPath();
        ctx.arc(cx + 95, cy, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 12px JetBrains Mono, monospace';
        ctx.fillText(`VCI (${(curDiam / 18).toFixed(1)} cm)`, cx - 90, cy + 4);
        ctx.fillText('AD', cx + 88, cy + 4);
      }

      ctx.restore();

      // Overlay sector markers
      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 12px JetBrains Mono, monospace';
      ctx.fillText(`VENTANA: ${windowView} · POCUS UCI`, 14, 24);
      ctx.fillText(`FC ${hr} lpm`, w - 94, 24);

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [windowView, fevi, hr, rvDilation, effusion, ivcCollapse]);

  return (
    <div className="sim-container">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>Fenotipos POCUS:</span>
        <button type="button" className="btn btn-sm" onClick={() => applyPreset('normal')}>Normal</button>
        <button type="button" className="btn btn-sm" onClick={() => applyPreset('cardiogenic')}>Shock Cardiogénico</button>
        <button type="button" className="btn btn-sm" onClick={() => applyPreset('tamponade')}>Taponamiento</button>
        <button type="button" className="btn btn-sm" onClick={() => applyPreset('tep')}>TEP / Signo D</button>
        <button type="button" className="btn btn-sm" onClick={() => applyPreset('hypovolemia')}>Hipovolemia (VCI)</button>
      </div>

      <div className="sim-grid">
        <div className="sim-screen">
          <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
            {(['PLAX', 'PSAX', 'A4C', 'IVC'] as const).map((vw) => (
              <button
                key={vw}
                type="button"
                className={`btn btn-sm ${windowView === vw ? 'btn-primary' : ''}`}
                onClick={() => setWindowView(vw)}
              >
                {vw === 'IVC' ? 'Subcostal / VCI' : vw}
              </button>
            ))}
          </div>
          <canvas ref={canvasRef} width={600} height={360} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8 }} />
          <div className="sim-kpi-row" style={{ marginTop: 10 }}>
            <div className="sim-kpi">
              <div className="sim-kpi-label">FEVI est.</div>
              <div className="sim-kpi-value" style={{ color: fevi < 35 ? '#f87171' : '#4ade80' }}>{fevi}%</div>
            </div>
            <div className="sim-kpi">
              <div className="sim-kpi-label">VTI TSVI</div>
              <div className="sim-kpi-value" style={{ color: vti < 15 ? '#f59e0b' : '#38bdf8' }}>{vti} cm</div>
            </div>
            <div className="sim-kpi">
              <div className="sim-kpi-label">Vol. Sistólico</div>
              <div className="sim-kpi-value">{sv} mL</div>
            </div>
            <div className="sim-kpi">
              <div className="sim-kpi-label">Gasto Card.</div>
              <div className="sim-kpi-value" style={{ color: co < 3.5 ? '#f87171' : '#4ade80' }}>{co} L/m</div>
            </div>
          </div>
        </div>

        <div className="sim-card">
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Heart size={16} /> Controles Ecocardiográficos
          </strong>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>FEVI (Contractilidad VI)</span><strong>{fevi}%</strong></div>
            <input type="range" min={10} max={80} value={fevi} onChange={(e) => setFevi(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Frecuencia Cardíaca</span><strong>{hr} lpm</strong></div>
            <input type="range" min={40} max={160} value={hr} onChange={(e) => setHr(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Sobrecarga / Dilatación VD (Signo D)</span><strong>{rvDilation}%</strong></div>
            <input type="range" min={0} max={100} value={rvDilation} onChange={(e) => setRvDilation(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Derrame Pericárdico</span><strong>{effusion}%</strong></div>
            <input type="range" min={0} max={100} value={effusion} onChange={(e) => setEffusion(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Colapsabilidad VCI</span><strong>{ivcCollapse}%</strong></div>
            <input type="range" min={0} max={95} value={ivcCollapse} onChange={(e) => setIvcCollapse(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>VTI TSVI (Doppler pulsado)</span><strong>{vti} cm</strong></div>
            <input type="range" min={6} max={28} value={vti} onChange={(e) => setVti(Number(e.target.value))} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. SIMULADOR HEMODINÁMICO Y DROGAS VASOACTIVAS
// ============================================================================
export const HemodynamicSimulator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shockType, setShockType] = useState<'septico' | 'cardiogenico' | 'hipovolemico'>('septico');
  const [nora, setNora] = useState(0.15); // ug/kg/min
  const [vaso, setVaso] = useState(0.0); // U/min
  const [dobuta, setDobuta] = useState(0); // ug/kg/min
  const [fluidos, setFluidos] = useState(500); // mL

  const hemo = useMemo(() => {
    const base =
      shockType === 'septico'
        ? { svr: 580, contract: 0.92, preload: 0.72, hr: 112 }
        : shockType === 'cardiogenico'
          ? { svr: 1450, contract: 0.42, preload: 1.18, hr: 108 }
          : { svr: 1380, contract: 1.05, preload: 0.45, hr: 124 };

    const effPreload = Math.min(1.25, base.preload + (fluidos / 1000) * 0.24);
    const effSvr = Math.round(base.svr + nora * 720 + vaso * 6800 - dobuta * 22);
    const effContract = Math.min(1.3, base.contract + dobuta * 0.032 + nora * 0.08);
    const hr = Math.round(base.hr + dobuta * 1.4 - Math.min(14, (fluidos / 1000) * 6));
    const sv = Math.round(68 * effContract * Math.min(1.05, effPreload));
    const co = +((sv * hr) / 1000).toFixed(1);
    const cvp = Math.max(2, Math.round(effPreload * 12));
    const map = Math.max(32, Math.round((co * effSvr) / 80 + cvp));
    const sbp = Math.round(map + sv * 0.45);
    const dbp = Math.max(22, Math.round(map - sv * 0.22));
    const vpp = Math.max(4, Math.round((1.15 - effPreload) * 32));
    return { map, sbp, dbp, hr, co, effSvr, cvp, vpp };
  }, [shockType, nora, vaso, dobuta, fluidos]);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const elapsed = (now - start) / 1000;

      ctx.fillStyle = '#070d14';
      ctx.fillRect(0, 0, w, h);

      const drawWave = (yCenter: number, amp: number, color: string, label: string, fn: (t: number) => number) => {
        ctx.fillStyle = color;
        ctx.font = '600 11px JetBrains Mono, monospace';
        ctx.fillText(label, 12, yCenter - amp - 8);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x < w; x += 2) {
          const t = elapsed - 5 + (x / w) * 5;
          const y = yCenter - fn(t) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      const freq = hemo.hr / 60;
      // ECG
      drawWave(64, 34, '#4ade80', 'ECG II', (t) => {
        const p = ((t * freq) % 1 + 1) % 1;
        if (p > 0.1 && p < 0.18) return 0.2 * Math.sin(((p - 0.1) / 0.08) * Math.PI);
        if (p > 0.22 && p < 0.24) return -0.25;
        if (p >= 0.24 && p < 0.28) return 1.0;
        if (p >= 0.28 && p < 0.31) return -0.35;
        if (p > 0.42 && p < 0.56) return 0.32 * Math.sin(((p - 0.42) / 0.14) * Math.PI);
        return 0;
      });

      // Arterial line with pulse pressure variation (VPP)
      drawWave(170, 42, '#f87171', `LINEA ARTERIAL (${hemo.sbp}/${hemo.dbp} · PAM ${hemo.map})`, (t) => {
        const p = ((t * freq) % 1 + 1) % 1;
        const respMod = 1 + (hemo.vpp / 100) * 0.5 * Math.sin(t * 1.5);
        const sys = p < 0.3 ? Math.sin((p / 0.3) * Math.PI) : 0;
        const dicrotic = p >= 0.3 && p < 0.55 ? 0.35 * Math.sin(((p - 0.3) / 0.25) * Math.PI) : 0;
        return ((sys + dicrotic) * respMod - 0.35) * (hemo.map / 75);
      });

      // SpO2 Pleth
      drawWave(272, 28, '#38bdf8', 'PLETISMOGRAFÍA SpO₂', (t) => {
        const p = (((t - 0.12) * freq) % 1 + 1) % 1;
        return Math.sin(p * Math.PI) * 0.8 + Math.sin(p * Math.PI * 2) * 0.2 - 0.3;
      });

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [hemo]);

  return (
    <div className="sim-container">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className={`btn btn-sm ${shockType === 'septico' ? 'btn-primary' : ''}`} onClick={() => { setShockType('septico'); setNora(0.15); setVaso(0); setDobuta(0); setFluidos(500); }}>Shock Séptico</button>
        <button type="button" className={`btn btn-sm ${shockType === 'cardiogenico' ? 'btn-primary' : ''}`} onClick={() => { setShockType('cardiogenico'); setNora(0.1); setVaso(0); setDobuta(4); setFluidos(0); }}>Shock Cardiogénico</button>
        <button type="button" className={`btn btn-sm ${shockType === 'hipovolemico' ? 'btn-primary' : ''}`} onClick={() => { setShockType('hipovolemico'); setNora(0.05); setVaso(0); setDobuta(0); setFluidos(250); }}>Shock Hipovolémico</button>
      </div>

      <div className="sim-grid">
        <div className="sim-screen">
          <div className="sim-kpi-row" style={{ marginBottom: 10 }}>
            <div className="sim-kpi"><div className="sim-kpi-label">PAM (mmHg)</div><div className="sim-kpi-value" style={{ color: hemo.map < 65 ? '#f87171' : '#4ade80' }}>{hemo.map}</div></div>
            <div className="sim-kpi"><div className="sim-kpi-label">Gasto Card.</div><div className="sim-kpi-value" style={{ color: hemo.co < 4 ? '#f59e0b' : '#38bdf8' }}>{hemo.co} L/m</div></div>
            <div className="sim-kpi"><div className="sim-kpi-label">RVS</div><div className="sim-kpi-value">{hemo.effSvr}</div></div>
            <div className="sim-kpi"><div className="sim-kpi-label">VPP (%)</div><div className="sim-kpi-value" style={{ color: hemo.vpp > 13 ? '#fbbf24' : '#4ade80' }}>{hemo.vpp}%</div></div>
          </div>
          <canvas ref={canvasRef} width={640} height={320} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8 }} />
        </div>

        <div className="sim-card">
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Activity size={16} /> Titulación de Drogas Vasoactivas y Volumen
          </strong>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Noradrenalina</span><strong>{nora.toFixed(2)} µg/kg/min</strong></div>
            <input type="range" min={0} max={1.0} step={0.05} value={nora} onChange={(e) => setNora(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Vasopresina</span><strong>{vaso.toFixed(3)} U/min</strong></div>
            <input type="range" min={0} max={0.04} step={0.005} value={vaso} onChange={(e) => setVaso(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Dobutamina</span><strong>{dobuta} µg/kg/min</strong></div>
            <input type="range" min={0} max={15} step={1} value={dobuta} onChange={(e) => setDobuta(Number(e.target.value))} />
          </div>
          <div className="sim-slider-row">
            <div className="sim-slider-head"><span>Cristaloides administrados</span><strong>{fluidos} mL</strong></div>
            <input type="range" min={0} max={3000} step={250} value={fluidos} onChange={(e) => setFluidos(Number(e.target.value))} />
          </div>
          <div style={{ fontSize: 12.5, padding: 10, borderRadius: 8, background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            {hemo.vpp > 13
              ? '💧 VPP > 13%: probable respuesta positiva a volumen (verificar ritmo sinusal y Vt).'
              : '✅ VPP ≤ 13%: en zona plana de Frank-Starling; evitar sobrecarga hídrica innecesaria.'}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. SIMULADOR ÁCIDO-BASE (HENDERSON-HASSELBALCH + STEWART)
// ============================================================================
export const AcidBaseSimulator: React.FC = () => {
  const [ph, setPh] = useState(7.24);
  const [pco2, setPco2] = useState(28);
  const [hco3, setHco3] = useState(12);
  const [na, setNa] = useState(138);
  const [cl, setCl] = useState(102);
  const [alb, setAlb] = useState(2.8); // g/dL
  const [lactate, setLactate] = useState(5.4);

  const analysis = useMemo(() => {
    const ag = +(na - (cl + hco3)).toFixed(1);
    const agCorr = +(ag + 2.5 * (4.0 - alb)).toFixed(1);
    const sidSimple = +(na - cl).toFixed(1);
    const wintersLow = +(1.5 * hco3 + 8 - 2).toFixed(1);
    const wintersHigh = +(1.5 * hco3 + 8 + 2).toFixed(1);
    const deltaAg = agCorr - 12;
    const deltaHco3 = 24 - hco3;
    const deltaRatio = deltaHco3 > 0 ? +(deltaAg / deltaHco3).toFixed(2) : null;

    let primary = 'Equilibrio normal o trastorno compensado';
    if (ph < 7.35) {
      primary = hco3 < 22 ? 'Acidemia Metabólica Primaria' : 'Acidemia Respiratoria Primaria';
    } else if (ph > 7.45) {
      primary = hco3 > 26 ? 'Alcalemia Metabólica Primaria' : 'Alcalemia Respiratoria Primaria';
    }

    const findings: string[] = [];
    if (agCorr > 12) findings.push(`Anión Gap corregido elevado (${agCorr} mEq/L) → ácidos fijos (lactato ${lactate} mmol/L, cetoácidos, uremia, tóxicos).`);
    if (hco3 < 22) {
      if (pco2 < wintersLow) findings.push(`pCO₂ (${pco2}) menor al rango de Winter (${wintersLow}–${wintersHigh}): alcalosis respiratoria concomitante.`);
      else if (pco2 > wintersHigh) findings.push(`pCO₂ (${pco2}) mayor al rango de Winter (${wintersLow}–${wintersHigh}): acidosis respiratoria agregada (fatiga/hipoventilación).`);
      else findings.push(`Compensación respiratoria adecuada según Winter (${wintersLow}–${wintersHigh} mmHg).`);
    }
    if (deltaRatio !== null && agCorr > 12) {
      if (deltaRatio < 0.8) findings.push(`Delta-Delta = ${deltaRatio} (< 0,8): coexiste acidosis metabólica hiperclorémica (AG normal).`);
      else if (deltaRatio > 2.0) findings.push(`Delta-Delta = ${deltaRatio} (> 2,0): coexiste alcalosis metabólica o hipercapnia crónica compensada.`);
      else findings.push(`Delta-Delta = ${deltaRatio}: acidosis metabólica pura de Anión Gap elevado.`);
    }
    if (sidSimple < 36) findings.push(`Stewart: SID simplificado bajo (${sidSimple} mEq/L) → efecto hiperclorémico acidificante.`);
    if (alb < 3.5) findings.push(`Stewart: Hipoalbuminemia (${alb} g/dL) ejerce efecto alcalinizante que puede enmascarar acidosis.`);

    return { ag, agCorr, sidSimple, deltaRatio, primary, findings };
  }, [ph, pco2, hco3, na, cl, alb, lactate]);

  return (
    <div className="sim-container">
      <div className="sim-grid">
        <div className="sim-card">
          <strong>Ingreso de Gases Arteriales y Electrolitos</strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
            <div className="field-group"><label>pH</label><input type="number" step="0.01" value={ph} onChange={(e) => setPh(Number(e.target.value))} /></div>
            <div className="field-group"><label>pCO₂ (mmHg)</label><input type="number" step="1" value={pco2} onChange={(e) => setPco2(Number(e.target.value))} /></div>
            <div className="field-group"><label>HCO₃⁻ (mEq/L)</label><input type="number" step="0.5" value={hco3} onChange={(e) => setHco3(Number(e.target.value))} /></div>
            <div className="field-group"><label>Sodio Na⁺</label><input type="number" step="1" value={na} onChange={(e) => setNa(Number(e.target.value))} /></div>
            <div className="field-group"><label>Cloro Cl⁻</label><input type="number" step="1" value={cl} onChange={(e) => setCl(Number(e.target.value))} /></div>
            <div className="field-group"><label>Albúmina (g/dL)</label><input type="number" step="0.1" value={alb} onChange={(e) => setAlb(Number(e.target.value))} /></div>
            <div className="field-group"><label>Lactato (mmol/L)</label><input type="number" step="0.1" value={lactate} onChange={(e) => setLactate(Number(e.target.value))} /></div>
          </div>
        </div>

        <div className="sim-screen">
          <div style={{ fontSize: 15, fontWeight: 700, color: '#38bdf8', marginBottom: 10 }}>{analysis.primary}</div>
          <div className="sim-kpi-row" style={{ marginBottom: 12 }}>
            <div className="sim-kpi"><div className="sim-kpi-label">AG Medido</div><div className="sim-kpi-value">{analysis.ag}</div></div>
            <div className="sim-kpi"><div className="sim-kpi-label">AG Corregido</div><div className="sim-kpi-value" style={{ color: analysis.agCorr > 12 ? '#f59e0b' : '#4ade80' }}>{analysis.agCorr}</div></div>
            <div className="sim-kpi"><div className="sim-kpi-label">SID (Na-Cl)</div><div className="sim-kpi-value">{analysis.sidSimple}</div></div>
            <div className="sim-kpi"><div className="sim-kpi-label">Delta-Delta</div><div className="sim-kpi-value">{analysis.deltaRatio ?? '—'}</div></div>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6, color: '#dbeafe' }}>
            {analysis.findings.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
};
