"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { getTokenColor } from "@/lib/theme-tokens";

interface FlowNodeSpec {
  id: string;
  x: number;
  z: number;
  titleAr: string;
  titleEn: string;
  howBuiltAr: string;
  howBuiltEn: string;
  benefitAr: string;
  benefitEn: string;
}

const FLOW_NODES: FlowNodeSpec[] = [
  {
    id: "problem",
    x: -4.2,
    z: 0,
    titleAr: "المشكلة في المصنع",
    titleEn: "Factory Bottleneck / Problem",
    howBuiltAr: "يرصد النظام المشكلة لحظياً عبر تنبيهات كفاءة الماركر (< 85%)، عنق الزجاجة في الحياكة، وتكدس WIP.",
    howBuiltEn: "Detected live via Marker Eff (<85%) alerts, sewing bottlenecks, and WIP pile-ups.",
    benefitAr: "اكتشاف الخلل فور حدوثه على الأرض قبل نهاية الوردية أو ضياع الشحنة.",
    benefitEn: "Spot floor issues immediately before shift end or shipment loss.",
  },
  {
    id: "lean",
    x: -1.4,
    z: -1.7,
    titleAr: "التصنيع الرشيق: احذف الهدر",
    titleEn: "Lean: Eliminate Waste",
    howBuiltAr: "عزل لوط الصباغة، شاشة 3 ضغطات بدون ورق، سحب Kanban، ومنع خلط اللوطات (Poka-yoke).",
    howBuiltEn: "Shade Lot isolation, 3-tap paperless floor logging, Kanban pull, and Poka-yoke checks.",
    benefitAr: "إزالة الانتظار، الحركة الزائدة، وتكرار الفحص وإعادة التشغيل على خطوط الإنتاج.",
    benefitEn: "Removes waiting, excess motion, duplicate inspection, and rework.",
  },
  {
    id: "or",
    x: -1.4,
    z: 1.7,
    titleAr: "بحوث العمليات: احسب الحل الأمثل",
    titleEn: "OR: Compute Optimal Solution",
    howBuiltAr: "محرك حسابي يوازن الخطوط بدقائق SAM/SMV، يقلل هالك القص بالبرمجة الخطية، ويعيد توزيع تكلفة المرفوض.",
    howBuiltEn: "Balances lines via SAM/SMV, cuts fabric waste with linear programming, and redistributes reject cost.",
    benefitAr: "تحويل قرارات التشغيل والتسعير إلى أرقام دقيقة بأقل تكلفة وأعلى ربحية.",
    benefitEn: "Turns floor & pricing decisions into exact numbers at lowest cost.",
  },
  {
    id: "kaizen",
    x: 1.6,
    z: 0,
    titleAr: "تحسين مستمر بمشاركة العمال",
    titleEn: "Continuous Improvement (Kaizen)",
    howBuiltAr: "واجهة أوفلاين (PWA) للعمال والمشرفين تسجل الإنتاج والجودة لحظياً وتكشف التحسن اليومي.",
    howBuiltEn: "Offline PWA floor terminal engages operators & supervisors with live daily feedback.",
    benefitAr: "رفع التزام الفريق وتقليل الأخطاء المتكررة عبر مشاركة العامل في المؤشرات.",
    benefitEn: "Higher team engagement and fewer repeat defects through shared KPIs.",
  },
  {
    id: "decisions",
    x: 4.3,
    z: 0,
    titleAr: "قرارات أسرع وأرخص وأدق",
    titleEn: "Faster, Cheaper & Accurate Decisions",
    howBuiltAr: "لوحة قيادة لحظية + تقارير COGM وهامش FOB/CM الحقيقي بدون قيود يدوية.",
    howBuiltEn: "Live command center, COGM ledger, and true FOB/CM export margin with zero drift.",
    benefitAr: "حماية هامش الربح، تسليم طلبيات التصدير في موعدها، وخفض تكلفة القطعة.",
    benefitEn: "Protects export margin, hits delivery dates, and lowers unit cost.",
  },
];

export function LeanOrDiagram3D({ isAr }: { isAr: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeRef = useRef(activeIdx);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    activeRef.current = activeIdx;
  }, [activeIdx]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 300;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 8.8, 6.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const accentHex = getTokenColor("--chart-1", "#3ecf8e");
    const infoHex = getTokenColor("--chart-2", "#38bdf8");
    const activeHex = getTokenColor("--viz-active", "#f5b800");

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const keyLight = new THREE.DirectionalLight(0xfafafa, 1.0);
    keyLight.position.set(4, 12, 6);
    scene.add(keyLight);

    const grid = new THREE.GridHelper(16, 20, 0x27272a, 0x18181b);
    grid.position.y = -0.05;
    scene.add(grid);

    // 3D Node Boxes + Canvas Text Labels
    const nodeMeshes: THREE.Mesh[] = [];
    const boxGeo = new THREE.BoxGeometry(2.1, 0.45, 1.2);

    const makeLabelSprite = (text: string, borderColor: string) => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "rgba(9, 9, 11, 0.88)";
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(8, 12, 496, 104, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fafafa";
        ctx.font = "bold 28px 'IBM Plex Sans Arabic', 'IBM Plex Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, 256, 64);
      }
      const tex = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(2.35, 0.6, 1);
      return sprite;
    };

    FLOW_NODES.forEach((node, idx) => {
      const color = idx === 1 ? accentHex : idx === 2 ? infoHex : "#27272a";
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.45,
        metalness: 0.2,
      });
      const mesh = new THREE.Mesh(boxGeo, mat);
      mesh.position.set(node.x, 0.22, node.z);
      mesh.userData = { idx };
      scene.add(mesh);
      nodeMeshes.push(mesh);

      const label = makeLabelSprite(isAr ? node.titleAr : node.titleEn, idx === 1 ? accentHex : idx === 2 ? infoHex : "#52525b");
      label.position.set(node.x, 0.92, node.z);
      scene.add(label);
    });

    // Flow curves: 0->1->3->4 (top) and 0->2->3->4 (bottom)
    const topCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(FLOW_NODES[0].x, 0.25, FLOW_NODES[0].z),
      new THREE.Vector3(FLOW_NODES[1].x, 0.25, FLOW_NODES[1].z),
      new THREE.Vector3(FLOW_NODES[3].x, 0.25, FLOW_NODES[3].z),
      new THREE.Vector3(FLOW_NODES[4].x, 0.25, FLOW_NODES[4].z),
    ]);
    const botCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(FLOW_NODES[0].x, 0.25, FLOW_NODES[0].z),
      new THREE.Vector3(FLOW_NODES[2].x, 0.25, FLOW_NODES[2].z),
      new THREE.Vector3(FLOW_NODES[3].x, 0.25, FLOW_NODES[3].z),
      new THREE.Vector3(FLOW_NODES[4].x, 0.25, FLOW_NODES[4].z),
    ]);

    const topTube = new THREE.Mesh(
      new THREE.TubeGeometry(topCurve, 40, 0.045, 8, false),
      new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.7 })
    );
    const botTube = new THREE.Mesh(
      new THREE.TubeGeometry(botCurve, 40, 0.045, 8, false),
      new THREE.MeshBasicMaterial({ color: infoHex, transparent: true, opacity: 0.7 })
    );
    scene.add(topTube, botTube);

    const pulseGeo = new THREE.SphereGeometry(0.13, 12, 12);
    const pulseTop = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: accentHex }));
    const pulseBot = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: infoHex }));
    scene.add(pulseTop, pulseBot);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.idx as number;
        setActiveIdx(hitIdx);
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
      const t = clock.getElapsedTime();

      const u = (t * 0.22) % 1;
      pulseTop.position.copy(topCurve.getPointAt(u));
      pulseBot.position.copy(botCurve.getPointAt((u + 0.5) % 1));

      nodeMeshes.forEach((m, i) => {
        const isCurrent = i === activeRef.current;
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.emissive.set(isCurrent ? activeHex : "#000000");
        mat.emissiveIntensity = isCurrent ? 0.35 : 0;
        m.position.y = isCurrent ? 0.34 + Math.sin(t * 2.5) * 0.04 : 0.22;
      });

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 300;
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
  }, [reducedMotion, isAr]);

  const current = FLOW_NODES[activeIdx] ?? FLOW_NODES[0];

  return (
    <div className="card-industrial space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">
            {isAr
              ? "مخطط العلاقة التفاعلي 3D: كيف يعمل التصنيع الرشيق وبحوث العمليات معاً"
              : "Interactive 3D Flow: How Lean & Operations Research Work Together"}
          </h3>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {isAr
              ? "اضغط على أي خطوة في المخطط لمعرفة كيف بُني النظام عليها وما فائدتها للمصنع"
              : "Click any node to see how Garment Planet OS implements it and its factory benefit"}
          </p>
        </div>
        <span className="factory-ticket px-2 py-0.5 text-[11px]" style={{ color: "var(--accent-ink)" }}>
          Lean + OR 3D Flow
        </span>
      </div>

      {/* 3D Canvas (or static diagram for reduced motion) */}
      {!reducedMotion && (
        <div
          ref={containerRef}
          className="h-64 w-full cursor-pointer rounded-lg border sm:h-72"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-canvas)" }}
          aria-label="3D Lean and Operations Research Flow Diagram"
        />
      )}

      {/* Interactive Node Stepper */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
        {FLOW_NODES.map((node, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className="rounded-lg border px-3 py-2 text-start text-xs font-medium transition-colors"
              style={{
                backgroundColor: isCurrent ? "var(--accent-soft)" : "var(--bg-elevated)",
                borderColor: isCurrent ? "var(--viz-active)" : "var(--border-subtle)",
                color: isCurrent ? "var(--accent-ink)" : "var(--text-secondary)",
              }}
            >
              <span className="font-mono-kpi me-1.5 text-[10px]">0{idx + 1}</span>
              {isAr ? node.titleAr : node.titleEn}
            </button>
          );
        })}
      </div>

      {/* Active Node Explanation: How System Is Built + Manufacturing Benefit */}
      <div
        className="grid grid-cols-1 gap-4 rounded-xl border p-4 md:grid-cols-2"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-strong)" }}
      >
        <div>
          <div className="text-[11px] font-semibold" style={{ color: "var(--accent-ink)" }}>
            {isAr ? "كيف بُني النظام على هذه الخطوة؟" : "How Garment Planet OS implements this:"}
          </div>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-primary)" }}>
            {isAr ? current.howBuiltAr : current.howBuiltEn}
          </p>
        </div>
        <div>
          <div className="text-[11px] font-semibold" style={{ color: "var(--chart-2)" }}>
            {isAr ? "الفائدة المباشرة في مجال التصنيع:" : "Direct Manufacturing Benefit:"}
          </div>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {isAr ? current.benefitAr : current.benefitEn}
          </p>
        </div>
      </div>
    </div>
  );
}
