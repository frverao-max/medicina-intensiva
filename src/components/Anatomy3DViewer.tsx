import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Eye, Layers, Play, Pause, RotateCcw } from 'lucide-react';
import type { AnatomyModelId } from '../types/workspace';

interface Anatomy3DViewerProps {
  model: AnatomyModelId;
}

interface StructureInfo {
  id: string;
  name: string;
  color: string;
  clinicalNote: string;
}

const STRUCTURES: Record<AnatomyModelId, StructureInfo[]> = {
  heart: [
    { id: 'lv', name: 'Ventrículo Izquierdo (VI)', color: '#c83e4d', clinicalNote: 'Pared gruesa sistémica; evaluar FEVI, contractilidad segmentaria (SCA) y VTI TSVI en POCUS.' },
    { id: 'rv', name: 'Ventrículo Derecho (VD)', color: '#9e2a3b', clinicalNote: 'Pared delgada sensible a postcarga (TEP, SDRA, PEEP alta); signo D en PSAX indica sobrecarga.' },
    { id: 'la', name: 'Aurícula Izquierda (AI)', color: '#d95d68', clinicalNote: 'Refleja presiones de llenado crónicas (E/e′, volumen AI) y riesgo de FA.' },
    { id: 'ra', name: 'Aurícula Derecha (AD)', color: '#3b82f6', clinicalNote: 'Receptora de VCS/VCI; colapso sistólico precoz en taponamiento cardíaco.' },
    { id: 'aorta', name: 'Aorta Ascendente y Cayado', color: '#ef4444', clinicalNote: 'Evaluar raíz aórtica en PLAX (disección tipo A, insuficiencia aórtica aguda).' },
    { id: 'pa', name: 'Arteria Pulmonar y Tronco', color: '#2563eb', clinicalNote: 'Presión arterial pulmonar sistólica (PSAP) por regurgitación tricuspídea y tiempo de aceleración.' }
  ],
  brain: [
    { id: 'cortex', name: 'Hemisferios Cerebrales', color: '#e2b4a8', clinicalNote: 'Sitio de edema citotóxico/vasogénico; evaluar línea media y surcos en TC ante HIC.' },
    { id: 'ventricles', name: 'Sistema Ventricular', color: '#38bdf8', clinicalNote: 'Objetivo del Drenaje Ventricular Externo (DVE) en hidrocefalia aguda y HSA (punto de Kocher).' },
    { id: 'willis', name: 'Polígono de Willis', color: '#ef4444', clinicalNote: 'Localización típica de aneurismas saculares (ACoA, ACoP, ACM) y vasoespasmo monitorizable por DTC.' },
    { id: 'brainstem', name: 'Tronco Encefálico', color: '#d4a397', clinicalNote: 'Reflejos de tronco (pupilar, corneal, oculocefálico, tusígeno) esenciales en neuropronóstico y muerte encefálica.' },
    { id: 'cerebellum', name: 'Cerebelo (Fosa Posterior)', color: '#c48f82', clinicalNote: 'Espacio rígido: infartos o hematomas cerebelosos causan hidrocefalia obstructiva y compresión troncal precoz.' }
  ],
  lungs: [
    { id: 'trachea', name: 'Tráquea y Carina', color: '#cbd5e1', clinicalNote: 'Referencia para punta del TOT (3–5 cm sobre carina) y broncoscopía en UCI.' },
    { id: 'rlung', name: 'Pulmón Derecho (3 lóbulos)', color: '#e88d9c', clinicalNote: 'Bronquio fuente más vertical y corto: mayor riesgo de intubación selectiva derecha y aspiración.' },
    { id: 'llung', name: 'Pulmón Izquierdo (2 lóbulos)', color: '#d97a8b', clinicalNote: 'Ventilación protectora (4–8 mL/kg PBW) y reclutamiento dorsal con decúbito prono en SDRA.' },
    { id: 'diaphragm', name: 'Diafragma', color: '#b45309', clinicalNote: 'Músculo inspiratorio principal; evaluar grosor y excursión por eco en destete difícil (VIDD).' }
  ],
  vessels: [
    { id: 'ijv', name: 'Vena Yugular Interna (VYI)', color: '#2563eb', clinicalNote: 'Acceso CVC de primera línea guiado por ecografía; compresible, lateral/anterior a carótida, aumenta con Trendelenburg.' },
    { id: 'carotid', name: 'Arteria Carótida Común', color: '#dc2626', clinicalNote: 'Medial y posterior a VYI; pulsátil y no compresible. Evitar punción inadvertida confirmando aguja en tiempo real.' },
    { id: 'subclavian', name: 'Vena Subclavia', color: '#3b82f6', clinicalNote: 'Menor tasa de infección relacionada a catéter (3SITES), pero mayor riesgo de neumotórax.' },
    { id: 'pleura', name: 'Cúpula Pleural', color: '#94a3b8', clinicalNote: 'Estructura crítica inmediata bajo subclavia y tercio inferior de VYI; descartar neumotórax post-CVC con POCUS pulmonar.' }
  ]
};

export const Anatomy3DViewer: React.FC<Anatomy3DViewerProps> = ({ model }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string>(STRUCTURES[model][0].id);
  const [transparent, setTransparent] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [animatePhysio, setAnimatePhysio] = useState(true);
  const [rate, setRate] = useState(72);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const meshesRef = useRef<Record<string, THREE.Object3D>>({});
  const stateRef = useRef({ selectedId, transparent, wireframe, animatePhysio, rate });

  useEffect(() => {
    setSelectedId(STRUCTURES[model][0].id);
  }, [model]);

  useEffect(() => {
    stateRef.current = { selectedId, transparent, wireframe, animatePhysio, rate };
    // Apply highlight & material updates immediately
    Object.entries(meshesRef.current).forEach(([id, obj]) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (!m) return;
          const isSel = id === selectedId;
          m.wireframe = wireframe;
          m.transparent = transparent || id === 'cortex' || id === 'pleura';
          m.opacity = isSel ? 0.98 : transparent ? 0.32 : id === 'cortex' ? 0.45 : id === 'pleura' ? 0.42 : 0.94;
          m.emissive.setHex(isSel ? 0x1b4965 : 0x000000);
          m.emissiveIntensity = isSel ? 0.45 : 0;
        }
      });
    });
  }, [selectedId, transparent, wireframe, animatePhysio, rate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 460;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.8, 5.4);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.4;
    controls.maxDistance = 11;
    controlsRef.current = controls;

    // Clinical studio lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.85));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const map: Record<string, THREE.Object3D> = {};
    const makeMat = (hex: string, rough = 0.42, opacity = 0.94) =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        roughness: rough,
        metalness: 0.08,
        transparent: opacity < 0.94,
        opacity
      });

    const tagMesh = (obj: THREE.Object3D, id: string) => {
      obj.userData.structureId = id;
      obj.traverse((c) => {
        c.userData.structureId = id;
      });
      map[id] = obj;
      rootGroup.add(obj);
    };

    if (model === 'heart') {
      // Left Ventricle
      const lv = new THREE.Mesh(new THREE.SphereGeometry(0.92, 32, 32), makeMat('#c83e4d'));
      lv.scale.set(0.85, 1.25, 0.82);
      lv.position.set(0.36, -0.35, 0.05);
      lv.rotation.z = 0.25;
      tagMesh(lv, 'lv');

      // Right Ventricle
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.76, 32, 32), makeMat('#9e2a3b'));
      rv.scale.set(0.82, 1.15, 0.72);
      rv.position.set(-0.42, -0.28, 0.32);
      rv.rotation.z = -0.18;
      tagMesh(rv, 'rv');

      // Left Atrium
      const la = new THREE.Mesh(new THREE.SphereGeometry(0.55, 28, 28), makeMat('#d95d68'));
      la.position.set(0.45, 0.68, -0.25);
      tagMesh(la, 'la');

      // Right Atrium
      const ra = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 28), makeMat('#3b82f6'));
      ra.position.set(-0.62, 0.56, 0.14);
      tagMesh(ra, 'ra');

      // Aortic Arch
      const aortaCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.15, 0.45, 0.05),
        new THREE.Vector3(0.22, 1.35, 0.05),
        new THREE.Vector3(-0.08, 1.75, -0.15),
        new THREE.Vector3(-0.32, 1.32, -0.52),
        new THREE.Vector3(-0.22, -0.8, -0.6)
      ]);
      const aorta = new THREE.Mesh(new THREE.TubeGeometry(aortaCurve, 44, 0.22, 16, false), makeMat('#ef4444', 0.35));
      tagMesh(aorta, 'aorta');

      // Pulmonary Artery
      const paCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.26, 0.38, 0.48),
        new THREE.Vector3(-0.08, 1.18, 0.36),
        new THREE.Vector3(0.68, 1.16, 0.12)
      ]);
      const pa = new THREE.Mesh(new THREE.TubeGeometry(paCurve, 32, 0.19, 14, false), makeMat('#2563eb', 0.38));
      tagMesh(pa, 'pa');
    } else if (model === 'brain') {
      const cortexGroup = new THREE.Group();
      const leftH = new THREE.Mesh(new THREE.SphereGeometry(1.18, 36, 36), makeMat('#e2b4a8', 0.55, 0.45));
      leftH.scale.set(0.72, 0.92, 1.18);
      leftH.position.set(-0.64, 0.35, 0);
      const rightH = leftH.clone();
      rightH.position.set(0.64, 0.35, 0);
      cortexGroup.add(leftH, rightH);
      tagMesh(cortexGroup, 'cortex');

      // Lateral Ventricles
      const ventGroup = new THREE.Group();
      const vGeo = new THREE.TorusGeometry(0.45, 0.13, 14, 28, Math.PI * 1.25);
      const vL = new THREE.Mesh(vGeo, makeMat('#38bdf8', 0.25));
      vL.position.set(-0.26, 0.38, 0.05);
      vL.rotation.y = Math.PI / 2;
      const vR = vL.clone();
      vR.position.set(0.26, 0.38, 0.05);
      ventGroup.add(vL, vR);
      tagMesh(ventGroup, 'ventricles');

      // Circle of Willis ring + MCA branches
      const willisGroup = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 12, 24), makeMat('#ef4444', 0.3));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, -0.2, 0.22);
      const mcaL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 10), makeMat('#ef4444', 0.3));
      mcaL.rotation.z = Math.PI / 2.2;
      mcaL.position.set(-0.65, -0.1, 0.22);
      const mcaR = mcaL.clone();
      mcaR.rotation.z = -Math.PI / 2.2;
      mcaR.position.set(0.65, -0.1, 0.22);
      willisGroup.add(ring, mcaL, mcaR);
      tagMesh(willisGroup, 'willis');

      // Brainstem
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 1.35, 20), makeMat('#d4a397', 0.5));
      stem.position.set(0, -0.85, -0.15);
      stem.rotation.x = 0.22;
      tagMesh(stem, 'brainstem');

      // Cerebellum
      const cereb = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 24), makeMat('#c48f82', 0.6));
      cereb.scale.set(1.3, 0.72, 0.85);
      cereb.position.set(0, -0.68, -0.78);
      tagMesh(cereb, 'cerebellum');
    } else if (model === 'lungs') {
      // Trachea & Carina
      const trachGroup = new THREE.Group();
      const tTube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 18), makeMat('#cbd5e1', 0.4));
      tTube.position.set(0, 1.15, 0);
      const bR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.85, 14), makeMat('#cbd5e1', 0.4));
      bR.position.set(-0.34, 0.28, 0);
      bR.rotation.z = -0.65;
      const bL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.95, 14), makeMat('#cbd5e1', 0.4));
      bL.position.set(0.42, 0.22, 0);
      bL.rotation.z = 0.82;
      trachGroup.add(tTube, bR, bL);
      tagMesh(trachGroup, 'trachea');

      // Right Lung
      const rLung = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 32), makeMat('#e88d9c', 0.55));
      rLung.scale.set(0.78, 1.48, 0.75);
      rLung.position.set(-0.92, -0.18, 0);
      tagMesh(rLung, 'rlung');

      // Left Lung
      const lLung = new THREE.Mesh(new THREE.SphereGeometry(0.94, 32, 32), makeMat('#d97a8b', 0.55));
      lLung.scale.set(0.72, 1.42, 0.74);
      lLung.position.set(0.92, -0.18, 0);
      tagMesh(lLung, 'llung');

      // Diaphragm Dome
      const diaph = new THREE.Mesh(
        new THREE.SphereGeometry(1.65, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.35),
        makeMat('#b45309', 0.5)
      );
      diaph.scale.set(1.15, 0.48, 0.65);
      diaph.position.set(0, -1.72, 0);
      tagMesh(diaph, 'diaphragm');
    } else {
      // Cervical / Thoracic Vascular Accesses
      const ijv = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.8, 22), makeMat('#2563eb', 0.35));
      ijv.position.set(-0.62, 0.35, 0.28);
      tagMesh(ijv, 'ijv');

      const carotid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.9, 22), makeMat('#dc2626', 0.3));
      carotid.position.set(-0.18, 0.35, 0.02);
      tagMesh(carotid, 'carotid');

      const subCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.6, -0.9, 0.2),
        new THREE.Vector3(-1.1, -0.7, 0.15),
        new THREE.Vector3(-1.95, -0.95, -0.05)
      ]);
      const subclavian = new THREE.Mesh(new THREE.TubeGeometry(subCurve, 30, 0.2, 16, false), makeMat('#3b82f6', 0.35));
      tagMesh(subclavian, 'subclavian');

      const pleura = new THREE.Mesh(new THREE.SphereGeometry(1.05, 28, 28), makeMat('#94a3b8', 0.5, 0.42));
      pleura.scale.set(1.2, 0.8, 0.85);
      pleura.position.set(-1.15, -1.45, -0.35);
      tagMesh(pleura, 'pleura');
    }

    meshesRef.current = map;

    // Click picking on 3D structures
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerClick = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(rootGroup.children, true);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.structureId as string | undefined;
        if (hitId) setSelectedId(hitId);
      }
    };
    renderer.domElement.addEventListener('click', onPointerClick);

    // Resize observer
    const onResize = () => {
      if (!container) return;
      const cw = container.clientWidth || 720;
      const ch = container.clientHeight || 460;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const st = stateRef.current;

      if (st.animatePhysio) {
        if (model === 'heart') {
          const beat = (t * (st.rate / 60)) % 1;
          const pulse = beat < 0.28 ? 1 - 0.075 * Math.sin((beat / 0.28) * Math.PI) : 1;
          rootGroup.scale.set(pulse, pulse, pulse);
        } else if (model === 'lungs') {
          const breath = 1 + 0.065 * Math.sin(t * 1.4);
          if (map.rlung) map.rlung.scale.set(0.78 * breath, 1.48 * breath, 0.75 * breath);
          if (map.llung) map.llung.scale.set(0.72 * breath, 1.42 * breath, 0.74 * breath);
          if (map.diaphragm) map.diaphragm.position.y = -1.72 - 0.14 * Math.sin(t * 1.4);
        } else {
          rootGroup.rotation.y = Math.sin(t * 0.25) * 0.18;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('click', onPointerClick);
      controls.dispose();
      renderer.dispose();
    };
  }, [model]);

  const list = STRUCTURES[model];
  const activeStruct = list.find((s) => s.id === selectedId) ?? list[0];

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 0.8, 5.4);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className="sim-container">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" className={`btn btn-sm ${animatePhysio ? 'btn-primary' : ''}`} onClick={() => setAnimatePhysio((v) => !v)}>
          {animatePhysio ? <Pause size={13} /> : <Play size={13} />} {animatePhysio ? 'Animación ON' : 'Pausado'}
        </button>
        <button type="button" className={`btn btn-sm ${transparent ? 'btn-primary' : ''}`} onClick={() => setTransparent((v) => !v)}>
          <Eye size={13} /> Transparencia
        </button>
        <button type="button" className={`btn btn-sm ${wireframe ? 'btn-primary' : ''}`} onClick={() => setWireframe((v) => !v)}>
          <Layers size={13} /> Malla 3D
        </button>
        <button type="button" className="btn btn-sm" onClick={resetCamera}>
          <RotateCcw size={13} /> Centrar vista
        </button>
        {model === 'heart' && (
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, marginLeft: 'auto' }}>
            FC: <strong>{rate} lpm</strong>
            <input type="range" min={40} max={160} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
          </label>
        )}
      </div>

      <div className="sim-grid">
        <div className="anatomy-canvas-wrap">
          <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
          <div
            style={{
              position: 'absolute',
              left: 12,
              bottom: 10,
              fontSize: 11.5,
              color: '#94a3b8',
              background: 'rgba(9,16,24,0.72)',
              padding: '4px 10px',
              borderRadius: 6
            }}
          >
            Arrastra para rotar 360° · Pellizca/rueda para zoom · Toca una estructura para inspeccionar
          </div>
        </div>

        <div className="sim-card">
          <strong>Estructuras y Correlación Clínica UCI</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {list.map((s) => (
              <button
                key={s.id}
                type="button"
                className="subpage-card"
                style={{
                  borderColor: s.id === activeStruct.id ? 'var(--accent)' : undefined,
                  background: s.id === activeStruct.id ? 'var(--accent-soft)' : undefined,
                  padding: '9px 11px'
                }}
                onClick={() => setSelectedId(s.id)}
              >
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 99,
                    background: s.color,
                    flexShrink: 0
                  }}
                />
                <span style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</span>
              </button>
            ))}
          </div>

          <div
            style={{
              marginTop: 6,
              padding: 12,
              borderRadius: 8,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              fontSize: 13,
              lineHeight: 1.55
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{activeStruct.name}</div>
            <div>{activeStruct.clinicalNote}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
