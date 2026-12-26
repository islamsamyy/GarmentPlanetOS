"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Box,
  ClipboardCheck,
  Cpu,
  Layers,
  QrCode,
  Scissors,
  Truck,
} from "lucide-react";

interface LayerSpec {
  code: string;
  titleAr: string;
  titleEn: string;
  inputAr: string;
  inputEn: string;
  processAr: string;
  processEn: string;
  outputAr: string;
  outputEn: string;
  href: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const WORKFLOW_LAYERS: LayerSpec[] = [
  {
    code: "L1",
    titleAr: "استلام الخامات وعزل لوط الصباغة",
    titleEn: "Raw Material Receipt & Shade-Lot Isolation",
    inputAr: "أثواب القماش + الإكسسوار من المورد",
    inputEn: "Incoming fabric rolls + trim BOM",
    processAr: "مسح QR لكل رول وربطه برقم لوط الصباغة (Shade Lot) لمنع خلط الدرجات.",
    processEn: "QR-tag every roll and lock its Shade Lot to prevent dye-lot mixing.",
    outputAr: "رصيد أمتار لحظي + بطاقة QR لكل ثوب",
    outputEn: "Live meter ledger + QR roll passport",
    href: "/dashboard/fabric-yard",
    icon: Layers,
  },
  {
    code: "L2",
    titleAr: "القص، كفاءة الماركر، وتوليد الباندلات",
    titleEn: "Cutting, Marker Efficiency & Bundle Generation",
    inputAr: "أثواب من نفس لوط الصباغة + خطة القص",
    inputEn: "Single-lot rolls + Cut Plan",
    processAr: "قياس كفاءة الماركر الفعلية مقابل المخططة (≥ 85%) ورصد هالك نهايات الأثواب.",
    processEn: "Measure actual vs. planned marker efficiency (≥ 85%) and log end-bit waste.",
    outputAr: "تذاكر باندلات QR بالمقاسات جاهزة للصالة",
    outputEn: "Size-ratio QR bundle tickets ready for floor",
    href: "/dashboard/cutting",
    icon: Scissors,
  },
  {
    code: "L3",
    titleAr: "خطوط الحياكة (80 ماكينة) والبصمة",
    titleEn: "Sewing Lines (80 Machines) & Biometrics",
    inputAr: "تذاكر الباندلات + حضور البصمة",
    inputEn: "Bundle QR tickets + biometric attendance",
    processAr: "تقفيل آخر اليوم بـ 3 ضغطات (أنتج / سليم / هالك) وحساب دقائق SAM وأجر القطعة أوفلاين.",
    processEn: "3-tap end-of-shift logging (Produced / Pass / Waste) with offline SAM & piece-rate calc.",
    outputAr: "كفاءة SAM لحظية + كشف عنق الزجاجة",
    outputEn: "Live SAM % + bottleneck detection",
    href: "/dashboard/operator-check",
    icon: Cpu,
  },
  {
    code: "L4",
    titleAr: "الغسيل والتشغيل الخارجي",
    titleEn: "Washing & Subcontracting",
    inputAr: "باندلات مرسلة للمغاسل / التطريز / الطباعة",
    inputEn: "Bundles dispatched to wash, print, or embroidery",
    processAr: "تتبع عهدة المورد، تسجيل التالف، وإضافة تكلفة التشغيل آلياً لدفتر الباندل.",
    processEn: "Track vendor custody, log damages, and auto-post subcontract costs to the bundle.",
    outputAr: "رصيد الموردين + تحديث تكلفة الباندل",
    outputEn: "Vendor ledger + updated bundle cost",
    href: "/dashboard/subcontracting",
    icon: Truck,
  },
  {
    code: "L5",
    titleAr: "الجودة AQL وإعادة توزيع تكلفة المرفوض",
    titleEn: "AQL Quality & Auto Reject Cost Redistribution",
    inputAr: "باندلات مكتملة جاهزة للفحص",
    inputEn: "Completed bundles entering QC",
    processAr: "فرز الدرجة الأولى والمرفوض، وتوزيع تكلفة المرفوض آلياً على القطع السليمة (Zero-Drift).",
    processEn: "Separate Grade-A vs. rejects and auto-redistribute reject cost onto surviving Grade-A pcs.",
    outputAr: "نسبة FPY + التكلفة الحقيقية للقطعة السليمة",
    outputEn: "First Pass Yield + true Grade-A unit cost",
    href: "/dashboard/quality",
    icon: ClipboardCheck,
  },
  {
    code: "L6",
    titleAr: "التعبئة Ratio Pack، التصدير، وإقفال الهامش",
    titleEn: "Ratio Pack, Export Shipping & True Margin Lock",
    inputAr: "قطع درجة أولى + أمر التصدير (FOB / CM)",
    inputEn: "Grade-A garments + Export Sales Order",
    processAr: "بناء كراتين الشحن بملصقات QR وربطها مباشرة بالمحاسبة العامة وقائمة الدخل.",
    processEn: "Build QR-labeled Ratio Pack cartons and post directly to General Ledger & P&L.",
    outputAr: "صافي هامش التصدير الحقيقي + شحنة موثقة",
    outputEn: "Locked True Gross Margin + verified shipment",
    href: "/dashboard/orders",
    icon: Box,
  },
];

function LayersCanvas3D({
  activeIdx,
  onSelect,
}: {
  activeIdx: number;
  onSelect: (idx: number) => void;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(activeIdx);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    activeRef.current = activeIdx;
  }, [activeIdx]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(7.8, 5.4, 9.6);
    camera.lookAt(0, 0.1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0xfafafa, 1.15);
    keyLight.position.set(8, 12, 8);
    scene.add(keyLight);

    const emeraldLight = new THREE.PointLight(0x3ecf8e, 1.8, 24);
    emeraldLight.position.set(-4, 4, 4);
    scene.add(emeraldLight);

    // Central vertical data spine connecting L1 -> L6
    const spineGeo = new THREE.CylinderGeometry(0.035, 0.035, 7.8, 12);
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0x3ecf8e,
      emissive: 0x3ecf8e,
      emissiveIntensity: 0.65,
    });
    const spine = new THREE.Mesh(spineGeo, spineMat);
    spine.position.y = 0;
    scene.add(spine);

    // Rising telemetry packets along the spine
    const packetGeo = new THREE.SphereGeometry(0.11, 12, 12);
    const packetMat = new THREE.MeshStandardMaterial({
      color: 0xfafafa,
      emissive: 0x3ecf8e,
      emissiveIntensity: 0.95,
    });
    const packets = [0, 0.33, 0.66].map(() => {
      const m = new THREE.Mesh(packetGeo, packetMat);
      scene.add(m);
      return m;
    });

    // 6 Stacked Architectural 3D Layers — generous vertical spacing so layers never overlap
    const slabs: THREE.Mesh[] = [];
    const outlines: THREE.LineSegments[] = [];
    const qrPins: THREE.Mesh[] = [];
    const stackGroup = new THREE.Group();
    scene.add(stackGroup);

    const pinGeo = new THREE.BoxGeometry(0.32, 0.08, 0.32);

    for (let i = 0; i < 6; i++) {
      const geo = new THREE.BoxGeometry(3.5, 0.14, 2.35);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 0.35,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88,
        emissive: 0x3ecf8e,
        emissiveIntensity: 0.03,
      });
      const slab = new THREE.Mesh(geo, mat);
      const baseY = (i - 2.5) * 1.28;
      slab.position.y = baseY;
      slab.userData = { layerIdx: i, baseY };
      stackGroup.add(slab);
      slabs.push(slab);

      const edges = new THREE.EdgesGeometry(geo);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x52525b });
      const outline = new THREE.LineSegments(edges, lineMat);
      outline.position.y = baseY;
      stackGroup.add(outline);
      outlines.push(outline);

      // Corner QR-node accent marker on each layer
      const pinMat = new THREE.MeshStandardMaterial({
        color: 0x3ecf8e,
        emissive: 0x3ecf8e,
        emissiveIntensity: 0.45,
      });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(1.42, baseY + 0.11, 0.86);
      stackGroup.add(pin);
      qrPins.push(pin);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(slabs);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.layerIdx as number;
        onSelectRef.current(idx);
      }
    };
    renderer.domElement.addEventListener("click", onClick);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const current = activeRef.current;

      // Subtle architectural rotation
      stackGroup.rotation.y = Math.sin(t * 0.35) * 0.18;

      slabs.forEach((slab, idx) => {
        const isCurrent = idx === current;
        const baseY = slab.userData.baseY as number;
        // Clear explode gap above/below active layer so nothing overlaps
        const offset = idx > current ? 0.38 : idx < current ? -0.38 : 0;
        const targetY = baseY + offset;
        const targetX = isCurrent ? 0.55 : 0;
        const targetScale = isCurrent ? 1.08 : 0.94;

        slab.position.y += (targetY - slab.position.y) * 0.1;
        slab.position.x += (targetX - slab.position.x) * 0.1;
        slab.scale.x += (targetScale - slab.scale.x) * 0.1;
        slab.scale.z += (targetScale - slab.scale.z) * 0.1;

        const mat = slab.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity += ((isCurrent ? 0.38 : 0.02) - mat.emissiveIntensity) * 0.1;
        mat.opacity += ((isCurrent ? 0.96 : 0.68) - mat.opacity) * 0.1;

        const outline = outlines[idx];
        outline.position.copy(slab.position);
        outline.scale.copy(slab.scale);
        (outline.material as THREE.LineBasicMaterial).color.setHex(
          isCurrent ? 0x3ecf8e : 0x52525b
        );

        const pin = qrPins[idx];
        pin.position.set(slab.position.x + 1.42 * slab.scale.x, slab.position.y + 0.11, 0.86 * slab.scale.z);
        (pin.material as THREE.MeshStandardMaterial).emissiveIntensity = isCurrent ? 0.95 : 0.25;
      });

      packets.forEach((p, i) => {
        const u = (t * 0.2 + i * 0.33) % 1;
        p.position.y = -3.6 + u * 7.2;
      });

      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("click", onClick);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="h-80 w-full cursor-pointer sm:h-[420px]"
      aria-label="Interactive 3D Multi-Layer Factory Workflow"
    />
  );
}

export function WorkflowLayers3D({ isAr }: { isAr: boolean }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = WORKFLOW_LAYERS[activeIdx];
  const Icon = current.icon;

  return (
    <section
      className="border-b px-4 py-16 lg:px-8"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span
              className="font-mono-kpi inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent-border)",
                color: "var(--accent-ink)",
              }}
            >
              {isAr ? "طبقات تشغيل النظام 3D (Layers)" : "3D Multi-Layer System Stack"}
            </span>
            <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
              {isAr
                ? "كيف يعمل Garment Planet OS كطبقات متصلة من استلام القماش حتى التصدير"
                : "How Garment Planet OS operates as 6 connected layers from fabric receipt to export"}
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {isAr
              ? "اضغط على أي طبقة في المجسم الـ 3D أو القائمة لتفكيكها ومعرفة المدخلات، المعالجة الآلية، والمخرجات."
              : "Click any 3D layer or step below to explode the stack and inspect inputs, automation, and outputs."}
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Left/Start: 3D Stacked Layers Canvas */}
          <div className="card-industrial p-4 lg:col-span-6">
            <div className="mb-2 flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="font-mono-kpi" style={{ color: "var(--accent-ink)" }}>
                {isAr ? "L1 → L6 · طبقات النظام" : "L1 → L6 · System Architecture"}
              </span>
              <span>{isAr ? "اضغط على أي طبقة للتركيز" : "Click any slab to inspect"}</span>
            </div>
            <LayersCanvas3D activeIdx={activeIdx} onSelect={setActiveIdx} />
          </div>

          {/* Right/End: Interactive Layer Selector + Detail Panel */}
          <div className="space-y-4 lg:col-span-6">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {WORKFLOW_LAYERS.map((layer, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={layer.code}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className="flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-start text-xs transition-colors"
                    style={{
                      backgroundColor: active ? "var(--bg-elevated)" : "var(--bg-surface)",
                      borderColor: active ? "var(--accent)" : "var(--border-subtle)",
                      color: active ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    <span
                      className="font-mono-kpi flex h-6 w-6 shrink-0 items-center justify-center rounded border text-[11px] font-medium"
                      style={{
                        backgroundColor: active ? "var(--accent-soft)" : "var(--bg-canvas)",
                        borderColor: active ? "var(--accent-border)" : "var(--border-subtle)",
                        color: active ? "var(--accent-ink)" : "var(--text-muted)",
                      }}
                    >
                      {layer.code}
                    </span>
                    <span className="truncate font-medium">
                      {isAr ? layer.titleAr : layer.titleEn}
                    </span>
                    <QrCode
                      className="ms-auto h-3.5 w-3.5 shrink-0"
                      style={{ color: active ? "var(--accent-ink)" : "var(--text-muted)" }}
                      aria-hidden="true"
                    />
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
                <div className="flex items-center justify-between gap-3 border-b pb-3.5" style={{ borderColor: "var(--border-subtle)" }}>
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-md border"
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
                        {current.code}
                      </div>
                      <h3 className="text-sm font-semibold">
                        {isAr ? current.titleAr : current.titleEn}
                      </h3>
                    </div>
                  </div>
                  <Link href={current.href} className="btn-secondary flex h-8 items-center gap-1.5 px-3 text-xs">
                    {isAr ? "افتح الشاشة" : "Open"}
                    <ArrowLeft className="icon-directional h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div
                    className="rounded-lg border p-3"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <div className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                      {isAr ? "المدخلات" : "Input"}
                    </div>
                    <div className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-primary)" }}>
                      {isAr ? current.inputAr : current.inputEn}
                    </div>
                  </div>
                  <div
                    className="rounded-lg border p-3"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <div className="text-[11px] font-medium" style={{ color: "var(--accent-ink)" }}>
                      {isAr ? "المعالجة الآلية" : "System Action"}
                    </div>
                    <div className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-primary)" }}>
                      {isAr ? current.processAr : current.processEn}
                    </div>
                  </div>
                  <div
                    className="rounded-lg border p-3"
                    style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <div className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                      {isAr ? "المخرجات" : "Output"}
                    </div>
                    <div className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-primary)" }}>
                      {isAr ? current.outputAr : current.outputEn}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
