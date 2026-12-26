"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Printer,
  QrCode,
  ScanLine,
  Settings,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

interface ImplStep {
  code: string;
  daysAr: string;
  daysEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  qrActionAr: string;
  qrActionEn: string;
  checklistAr: string[];
  checklistEn: string[];
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  qrIcon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const IMPL_STEPS: ImplStep[] = [
  {
    code: "01",
    daysAr: "الأيام 1–3",
    daysEn: "Days 1–3",
    titleAr: "إعداد المصنع والماكينات والبصمة",
    titleEn: "Factory Setup, Machines & Biometrics",
    summaryAr: "تعريف خطوط الحياكة، عدد الماكينات، صلاحيات الفريق، ومعدل المصروفات الصناعية لكل دقيقة SAM.",
    summaryEn: "Configure sewing lines, machine scale, RBAC staff roles, and overhead rate per SAM minute.",
    qrActionAr: "طباعة كارنيهات QR للعمال والمشرفين",
    qrActionEn: "Print operator & supervisor QR badges",
    checklistAr: [
      "ضبط العملة واللوجو وتفعيل المحطات المطلوبة",
      "ربط جهاز البصمة للحضور المنفصل عن الإنتاج",
      "توليد كارنيهات QR لكل عامل على الماكينات",
    ],
    checklistEn: [
      "Set currency, brand logo, and active station modules",
      "Connect biometric attendance separate from production logs",
      "Generate operator QR badges for the sewing floor",
    ],
    icon: Settings,
    qrIcon: QrCode,
  },
  {
    code: "02",
    daysAr: "الأيام 4–7",
    daysEn: "Days 4–7",
    titleAr: "ترميز مخزن القماش وباندلات القص بـ QR",
    titleEn: "QR Fabric Yard & Cutting Bundles",
    summaryAr: "لصق ملصق حراري 50×30mm على كل ثوب قماش برقم لوط الصباغة، وطباعة تذاكر QR لكل باندل قص.",
    summaryEn: "Apply 50×30mm thermal QR stickers to every roll by Shade Lot and print QR tickets per cut bundle.",
    qrActionAr: "طابعة حرارية + ماسح USB/Bluetooth في المخزن والقص",
    qrActionEn: "Thermal printer + 2D USB/BT scanner at yard & cutting",
    checklistAr: [
      "عزل لوطات الصباغة تلقائياً عند صرف القماش",
      "مراقبة كفاءة الماركر الفعلية (الهدف ≥ 85%)",
      "توليد تذاكر الباندلات بالمقاسات بضغطة واحدة",
    ],
    checklistEn: [
      "Enforce Shade Lot isolation on every fabric issue",
      "Track actual vs. planned marker efficiency (target ≥ 85%)",
      "Auto-generate size-ratio QR bundle tickets in one click",
    ],
    icon: Printer,
    qrIcon: Printer,
  },
  {
    code: "03",
    daysAr: "الأيام 8–11",
    daysEn: "Days 8–11",
    titleAr: "تشغيل صالة الحياكة (IN/OUT + 3 ضغطات أوفلاين)",
    titleEn: "Sewing Floor Rollout (IN/OUT + Offline PWA)",
    summaryAr: "تثبيت تابلت أو موبايل على كل خط يعمل أوفلاين بالكامل، مع تسجيل دخول/خروج وتقفيل يومي سريع.",
    summaryEn: "Mount offline-ready PWA tablets per line with 1-tap IN/OUT and fast end-of-shift logging.",
    qrActionAr: "مسح كارنيه العامل + QR الباندل في ثانيتين",
    qrActionEn: "2-second badge + bundle QR scan on floor",
    checklistAr: [
      "تسجيل IN/OUT وحفظ الإنتاج والهالك بضغطة واحدة",
      "مزامنة تلقائية بدون تكرار عند عودة الإنترنت",
      "كشف عنق الزجاجة وكفاءة SAM لحظياً لكل خط",
    ],
    checklistEn: [
      "1-tap IN/OUT with instant produced/pass/reject save",
      "Idempotent offline queue syncs when Wi-Fi returns",
      "Live SAM efficiency and bottleneck alerts per line",
    ],
    icon: Smartphone,
    qrIcon: ScanLine,
  },
  {
    code: "04",
    daysAr: "الأيام 12–14",
    daysEn: "Days 12–14",
    titleAr: "الجودة AQL، التعبئة بـ QR، وإقفال الهامش",
    titleEn: "AQL Quality, QR Cartons & True Margin Lock",
    summaryAr: "تفعيل إعادة توزيع تكلفة المرفوض آلياً، طباعة ملصقات QR لكراتين الشحن، ومراجعة قائمة الدخل.",
    summaryEn: "Enable auto reject cost redistribution, print Ratio Pack carton QR labels, and lock export P&L.",
    qrActionAr: "ملصق QR لكل كرتونة مربوط بلوط الصباغة الأصلي",
    qrActionEn: "Carton QR label traced back to original dye lot",
    checklistAr: [
      "حساب التكلفة الحقيقية للقطعة الدرجة الأولى آلياً",
      "بناء كراتين Ratio Pack بملصقات QR للتصدير",
      "قفل هامش FOB/CM الحقيقي في المحاسبة العامة",
    ],
    checklistEn: [
      "Auto-compute true Grade-A unit cost with zero drift",
      "Build Ratio Pack export cartons with QR labels",
      "Lock FOB/CM True Gross Margin in General Accounting",
    ],
    icon: ShieldCheck,
    qrIcon: QrCode,
  },
];

function ImplementationCanvas3D({
  activeStep,
  onSelectStep,
}: {
  activeStep: number;
  onSelectStep: (idx: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(activeStep);
  const onSelectRef = useRef(onSelectStep);

  useEffect(() => {
    activeRef.current = activeStep;
  }, [activeStep]);

  useEffect(() => {
    onSelectRef.current = onSelectStep;
  }, [onSelectStep]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 6.2, 11.2);
    camera.lookAt(0, 0.3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0xfafafa, 1.15);
    keyLight.position.set(6, 12, 8);
    scene.add(keyLight);

    const emeraldLight = new THREE.PointLight(0x3ecf8e, 1.9, 26);
    emeraldLight.position.set(-3, 5, 5);
    scene.add(emeraldLight);

    // Subtle architectural floor grid
    const grid = new THREE.GridHelper(16, 20, 0x27272a, 0x18181b);
    grid.position.y = -2.1;
    scene.add(grid);

    // 4 Ascending Octagonal Pedestals arranged in a crisp diagonal arc (zero overlap)
    const positions = [
      new THREE.Vector3(-3.6, -1.2, 0.9),
      new THREE.Vector3(-1.2, -0.35, -0.5),
      new THREE.Vector3(1.2, 0.5, 0.5),
      new THREE.Vector3(3.6, 1.35, -0.9),
    ];

    // Smooth emerald conduit connecting Step 01 -> 04
    const curve = new THREE.CatmullRomCurve3(positions);
    const tubeGeo = new THREE.TubeGeometry(curve, 60, 0.055, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x3ecf8e,
      emissive: 0x3ecf8e,
      emissiveIntensity: 0.55,
    });
    scene.add(new THREE.Mesh(tubeGeo, tubeMat));

    // Moving progress orb traveling along the implementation path
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xfafafa,
        emissive: 0x3ecf8e,
        emissiveIntensity: 0.95,
      })
    );
    scene.add(orb);

    const pedestals: THREE.Mesh[] = [];
    const rings: THREE.Mesh[] = [];
    const beacons: THREE.Mesh[] = [];

    positions.forEach((pos, idx) => {
      const group = new THREE.Group();
      group.position.copy(pos);

      // Hexagonal / octagonal architectural platform
      const pedGeo = new THREE.CylinderGeometry(0.95, 1.05, 0.34, 6);
      const pedMat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 0.4,
        metalness: 0.3,
        emissive: 0x3ecf8e,
        emissiveIntensity: 0.04,
      });
      const ped = new THREE.Mesh(pedGeo, pedMat);
      ped.userData = { stepIdx: idx };
      group.add(ped);
      pedestals.push(ped);

      // Emerald halo ring around platform
      const ringGeo = new THREE.TorusGeometry(1.12, 0.03, 12, 36);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x3f3f46,
        emissive: 0x3ecf8e,
        emissiveIntensity: 0.1,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
      rings.push(ring);

      // Floating geometric QR-cube beacon above each phase
      const beaconGeo = new THREE.OctahedronGeometry(0.34, 0);
      const beaconMat = new THREE.MeshStandardMaterial({
        color: 0x3ecf8e,
        roughness: 0.25,
        metalness: 0.4,
        emissive: 0x3ecf8e,
        emissiveIntensity: 0.3,
      });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.y = 0.78;
      beacon.userData = { stepIdx: idx };
      group.add(beacon);
      beacons.push(beacon);

      scene.add(group);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects([...pedestals, ...beacons]);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.stepIdx as number;
        onSelectRef.current(idx);
      }
    };
    renderer.domElement.addEventListener("click", handleClick);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const current = activeRef.current;

      pedestals.forEach((ped, idx) => {
        const isCurrent = idx === current;
        const mat = ped.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity += ((isCurrent ? 0.36 : 0.04) - mat.emissiveIntensity) * 0.1;

        const rMat = rings[idx].material as THREE.MeshStandardMaterial;
        rMat.emissiveIntensity += ((isCurrent ? 0.85 : 0.08) - rMat.emissiveIntensity) * 0.1;
        rMat.color.setHex(isCurrent ? 0x3ecf8e : 0x3f3f46);

        const beacon = beacons[idx];
        beacon.rotation.y = t * (isCurrent ? 1.4 : 0.5);
        beacon.rotation.x = t * 0.4;
        beacon.position.y = 0.78 + Math.sin(t * 2.2 + idx) * (isCurrent ? 0.14 : 0.05);
        const s = isCurrent ? 1.22 : 0.85;
        beacon.scale.x += (s - beacon.scale.x) * 0.1;
        beacon.scale.y += (s - beacon.scale.y) * 0.1;
        beacon.scale.z += (s - beacon.scale.z) * 0.1;
      });

      const u = (t * 0.18) % 1;
      orb.position.copy(curve.getPointAt(u));

      const focus = positions[current] ?? positions[0];
      camera.position.x += (focus.x * 0.35 - camera.position.x) * 0.04;
      camera.lookAt(focus.x * 0.2, 0.15, 0);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 540;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("click", handleClick);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-72 w-full cursor-pointer sm:h-96"
      aria-label="Interactive 3D 14-Day Factory Implementation Steps"
    />
  );
}

export function ImplementationSteps3D({ isAr }: { isAr: boolean }) {
  const [activeStep, setActiveStep] = useState(0);
  const current = IMPL_STEPS[activeStep];
  const Icon = current.icon;
  const QrBadgeIcon = current.qrIcon;

  return (
    <section
      id="implementation-3d"
      className="border-b px-4 py-16 lg:px-8"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span
              className="font-mono-kpi inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent-border)",
                color: "var(--accent-ink)",
              }}
            >
              <QrCode className="h-3.5 w-3.5" />
              {isAr ? "خطة التطبيق التفاعلية 3D (14 يوم)" : "3D 14-Day Implementation Roadmap"}
            </span>
            <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
              {isAr
                ? "كيف نُشغّل Garment Planet داخل مصنعك في 4 مراحل واضحة"
                : "How we deploy Garment Planet in your factory across 4 clear phases"}
            </h2>
          </div>
          <Link href="/guide" className="btn-secondary inline-flex h-9 shrink-0 items-center gap-1.5 px-3.5 text-xs">
            {isAr ? "الدليل الكامل خطوة بخطوة" : "Full step-by-step guide"}
            <ArrowLeft className="icon-directional h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* 3D Ascending Implementation Pedestals */}
          <div className="card-industrial p-4 lg:col-span-6">
            <div className="mb-2 flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="font-mono-kpi flex items-center gap-1.5" style={{ color: "var(--accent-ink)" }}>
                <QrCode className="h-3.5 w-3.5" />
                {isAr ? "4 مراحل تطبيق · 3D Roadmap" : "4 Rollout Phases · 3D Roadmap"}
              </span>
              <span>{isAr ? "اضغط على أي منصة لاستعراض المرحلة" : "Click any pedestal to inspect"}</span>
            </div>
            <ImplementationCanvas3D activeStep={activeStep} onSelectStep={setActiveStep} />
          </div>

          {/* Step Selector + QR Action Card */}
          <div className="space-y-4 lg:col-span-6">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {IMPL_STEPS.map((st, idx) => {
                const active = idx === activeStep;
                const StepQr = st.qrIcon;
                return (
                  <button
                    key={st.code}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className="flex flex-col items-start gap-1 rounded-lg border p-3 text-start transition-colors"
                    style={{
                      backgroundColor: active ? "var(--bg-elevated)" : "var(--bg-surface)",
                      borderColor: active ? "var(--accent)" : "var(--border-subtle)",
                    }}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className="font-mono-kpi text-[11px] font-medium"
                        style={{ color: active ? "var(--accent-ink)" : "var(--text-muted)" }}
                      >
                        {st.code}
                      </span>
                      <StepQr
                        className="h-3.5 w-3.5"
                        style={{ color: active ? "var(--accent-ink)" : "var(--text-muted)" }}
                      />
                    </div>
                    <span className="text-[11px] font-medium" style={{ color: "var(--text-primary)" }}>
                      {isAr ? st.daysAr : st.daysEn}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={current.code}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="card-industrial p-5"
              >
                <div
                  className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor: "var(--accent-soft)",
                        borderColor: "var(--accent-border)",
                        color: "var(--accent-ink)",
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-mono-kpi text-[11px]" style={{ color: "var(--accent-ink)" }}>
                        {isAr ? `المرحلة ${current.code} · ${current.daysAr}` : `Phase ${current.code} · ${current.daysEn}`}
                      </div>
                      <h3 className="text-sm font-semibold">
                        {isAr ? current.titleAr : current.titleEn}
                      </h3>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {isAr ? current.summaryAr : current.summaryEn}
                </p>

                {/* QR Action Highlight */}
                <div
                  className="mt-3.5 flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    borderColor: "var(--accent-border)",
                    color: "var(--accent-ink)",
                  }}
                >
                  <QrBadgeIcon className="h-4 w-4 shrink-0" />
                  <span className="font-medium">
                    {isAr ? `نقطة الـ QR: ${current.qrActionAr}` : `QR Checkpoint: ${current.qrActionEn}`}
                  </span>
                </div>

                <ul className="mt-4 space-y-2">
                  {(isAr ? current.checklistAr : current.checklistEn).map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        style={{ color: "var(--accent-ink)" }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
