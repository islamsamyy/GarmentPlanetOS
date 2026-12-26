"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface ZoneSpec {
  id: number;
  x: number;
  z: number;
  w: number;
  d: number;
}

const ZONES: ZoneSpec[] = [
  { id: 0, x: -4.2, z: -2.0, w: 2.6, d: 2.4 }, // 01 Fabric Yard
  { id: 1, x: -1.2, z: -2.0, w: 2.6, d: 2.4 }, // 02 Cutting Room
  { id: 2, x: 2.4, z: -2.0, w: 3.6, d: 2.4 },  // 03 Sewing Lines (80 machines)
  { id: 3, x: 2.4, z: 1.8, w: 3.6, d: 2.2 },   // 04 Wash & Subcontract
  { id: 4, x: -1.2, z: 1.8, w: 2.6, d: 2.2 },  // 05 Quality / AQL
  { id: 5, x: -4.2, z: 1.8, w: 2.6, d: 2.2 },  // 06 Packing & Export Dock
];

export function FactoryScene3D({
  activeStage,
  onSelectStage,
}: {
  activeStage: number;
  onSelectStage?: (idx: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(activeStage);
  const onSelectRef = useRef(onSelectStage);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    activeRef.current = activeStage;
  }, [activeStage]);

  useEffect(() => {
    onSelectRef.current = onSelectStage;
  }, [onSelectStage]);

  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();

    // Top-down isometric-angle architectural camera
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 10.5, 6.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting — Vercel crisp white key + Supabase emerald rim
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const keyLight = new THREE.DirectionalLight(0xfafafa, 1.1);
    keyLight.position.set(6, 14, 8);
    scene.add(keyLight);

    const emeraldRim = new THREE.PointLight(0x3ecf8e, 1.6, 28);
    emeraldRim.position.set(-4, 6, 2);
    scene.add(emeraldRim);

    // Architectural Factory Floor Grid
    const grid = new THREE.GridHelper(18, 24, 0x27272a, 0x18181b);
    grid.position.y = -0.05;
    scene.add(grid);

    // Factory Outer Perimeter Slab
    const slabGeo = new THREE.BoxGeometry(11.8, 0.12, 7.2);
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x111113,
      roughness: 0.75,
      metalness: 0.15,
    });
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.y = -0.08;
    scene.add(slab);

    // Closed-loop flow track connecting stations 01 -> 06
    const flowPoints = ZONES.map((z) => new THREE.Vector3(z.x, 0.14, z.z));
    const curve = new THREE.CatmullRomCurve3(flowPoints, false, "catmullrom", 0.15);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.05, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x3ecf8e,
      emissive: 0x3ecf8e,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    scene.add(new THREE.Mesh(tubeGeo, tubeMat));

    // Moving QR Bundle Pulses along the flow track
    const pulseGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const pulseMat = new THREE.MeshStandardMaterial({
      color: 0xfafafa,
      emissive: 0x3ecf8e,
      emissiveIntensity: 0.9,
    });
    const pulses = [0, 0.33, 0.66].map(() => {
      const m = new THREE.Mesh(pulseGeo, pulseMat);
      scene.add(m);
      return m;
    });

    // Build 6 Department Zones with miniature architectural equipment
    const zonePlatforms: THREE.Mesh[] = [];
    const zoneBorders: THREE.LineSegments[] = [];

    ZONES.forEach((zone, idx) => {
      const group = new THREE.Group();
      group.position.set(zone.x, 0, zone.z);

      // Base platform
      const platGeo = new THREE.BoxGeometry(zone.w, 0.16, zone.d);
      const platMat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 0.5,
        metalness: 0.25,
        emissive: 0x3ecf8e,
        emissiveIntensity: 0.02,
      });
      const plat = new THREE.Mesh(platGeo, platMat);
      plat.position.y = 0.08;
      plat.userData = { stageIdx: idx };
      group.add(plat);
      zonePlatforms.push(plat);

      // Crisp wireframe outline
      const edges = new THREE.EdgesGeometry(platGeo);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x3f3f46 });
      const border = new THREE.LineSegments(edges, lineMat);
      border.position.y = 0.085;
      group.add(border);
      zoneBorders.push(border);

      // Equipment details per department
      const equipMat = new THREE.MeshStandardMaterial({
        color: 0x27272a,
        roughness: 0.4,
        metalness: 0.4,
      });

      if (idx === 0) {
        // 01 Fabric Yard: cylindrical fabric rolls on racks
        for (let r = 0; r < 3; r++) {
          const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.8, 12), equipMat);
          roll.rotation.z = Math.PI / 2;
          roll.position.set(0, 0.36, -0.65 + r * 0.65);
          group.add(roll);
        }
      } else if (idx === 1) {
        // 02 Cutting Room: 2 long spreading/cutting tables
        for (let t = 0; t < 2; t++) {
          const table = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.24, 0.65), equipMat);
          table.position.set(0, 0.28, -0.48 + t * 0.96);
          group.add(table);
        }
      } else if (idx === 2) {
        // 03 Sewing Lines: 4x4 grid representing 80-machine clusters
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 5; col++) {
            const machine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.32), equipMat);
            machine.position.set(-1.2 + col * 0.6, 0.3, -0.65 + row * 0.65);
            group.add(machine);
          }
        }
      } else if (idx === 3) {
        // 04 Wash & Subcontract: industrial drums
        for (let d = 0; d < 3; d++) {
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.55, 16), equipMat);
          drum.position.set(-1.0 + d * 1.0, 0.44, 0);
          group.add(drum);
        }
      } else if (idx === 4) {
        // 05 Quality / AQL: inspection tables
        for (let q = 0; q < 2; q++) {
          const qTable = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 1.4), equipMat);
          qTable.position.set(-0.55 + q * 1.1, 0.31, 0);
          group.add(qTable);
        }
      } else if (idx === 5) {
        // 06 Packing & Export: stacked ratio-pack cartons
        for (let c = 0; c < 4; c++) {
          const carton = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.55), equipMat);
          carton.position.set(
            (c % 2 === 0 ? -0.48 : 0.48),
            0.38,
            c < 2 ? -0.42 : 0.42
          );
          group.add(carton);
        }
      }

      scene.add(group);
    });

    // Raycaster for interactive clicking on 3D departments
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(zonePlatforms);
      if (hits.length > 0 && onSelectRef.current) {
        const idx = hits[0].object.userData.stageIdx as number;
        onSelectRef.current(idx);
      }
    };
    renderer.domElement.addEventListener("click", handleClick);

    let rafId = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      const currentIdx = activeRef.current;

      // Update zone highlight & elevation
      zonePlatforms.forEach((plat, idx) => {
        const isCurrent = idx === currentIdx;
        const mat = plat.material as THREE.MeshStandardMaterial;
        const targetEmissive = isCurrent ? 0.32 : 0.02;
        mat.emissiveIntensity += (targetEmissive - mat.emissiveIntensity) * 0.1;

        const borderMat = zoneBorders[idx].material as THREE.LineBasicMaterial;
        borderMat.color.setHex(isCurrent ? 0x3ecf8e : 0x3f3f46);
      });

      // Animate QR bundle pulses along the closed-loop track
      pulses.forEach((pulse, i) => {
        const u = (elapsed * 0.14 + i * 0.33) % 1;
        const pt = curve.getPointAt(u);
        pulse.position.copy(pt);
      });

      // Smoothly pan top-down camera toward active department
      const targetZone = ZONES[currentIdx] ?? ZONES[0];
      const desiredX = targetZone.x * 0.42;
      const desiredZ = 6.2 + targetZone.z * 0.35;
      camera.position.x += (desiredX - camera.position.x) * 0.05;
      camera.position.z += (desiredZ - camera.position.z) * 0.05;
      camera.lookAt(targetZone.x * 0.35, 0, targetZone.z * 0.25);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("click", handleClick);
      renderer.dispose();
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    const labels = ["01 Fabric", "02 Cutting", "03 Sewing", "04 Subcontract", "05 Quality", "06 Packing"];
    return (
      <div
        className="grid h-72 w-full grid-cols-3 gap-2.5 rounded-lg border p-4 sm:h-80"
        style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-subtle)" }}
        aria-label="Static Factory Floorplan Diagram"
      >
        {labels.map((label, idx) => {
          const isActive = idx === activeStage;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelectStage?.(idx)}
              className="flex flex-col items-center justify-center rounded-lg border p-2 font-mono-kpi text-xs font-semibold transition-colors"
              style={{
                backgroundColor: isActive ? "var(--accent-soft)" : "var(--bg-elevated)",
                borderColor: isActive ? "var(--viz-active)" : "var(--border-subtle)",
                color: isActive ? "var(--accent-ink)" : "var(--text-secondary)",
              }}
            >
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-72 w-full cursor-pointer rounded-lg sm:h-80"
      aria-label="Interactive 3D Top-Down Factory Floorplan"
    />
  );
}
