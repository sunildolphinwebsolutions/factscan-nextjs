"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import SafeCanvas from "@/components/common/SafeCanvas";
import {
  drawFeaturePhoneScreen,
  FEATURE_STEPS,
} from "./featuresData";
import {
  HERO_CHOCO_PRODUCT,
  HERO_RAGI_PRODUCT,
} from "../store/storeData";
import { getProductTexture } from "../store/storeTextures";

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function getHexBadgeTexture(lines: [string, string]): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FB636B";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 32px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(lines[0], 128, 108);
  ctx.fillText(lines[1], 128, 148);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getGradeBTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 180;
  c.height = 220;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#84CC16";
  ctx.fillRect(0, 0, 180, 220);
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(18, 16, 144, 44, 8);
  ctx.fill();
  ctx.fillStyle = "#65A30D";
  ctx.font = "800 28px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GRADE", 90, 48);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 96px system-ui, sans-serif";
  ctx.fillText("B", 90, 152);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function Step3DThemeProps({ activeIndex }: { activeIndex: number }) {
  const chocoTex = useMemo(() => getProductTexture(HERO_CHOCO_PRODUCT), []);
  const ragiTex = useMemo(() => getProductTexture(HERO_RAGI_PRODUCT), []);
  const gradeBTex = useMemo(() => getGradeBTexture(), []);
  const hexTextures = useMemo(
    () => [
      getHexBadgeTexture(["HIGH IN", "CALORIES"]),
      getHexBadgeTexture(["HIGH IN", "SALT"]),
      getHexBadgeTexture(["HIGH IN", "SUGAR"]),
      getHexBadgeTexture(["HIGH IN", "SAT. FAT"]),
    ],
    []
  );

  if (activeIndex === 0) {
    // 01: 3D Ring Gauge on left + 3D Grade B card on right
    return (
      <group>
        <group position={[-0.76, -0.32, 0.05]}>
          <mesh castShadow>
            <torusGeometry args={[0.23, 0.042, 16, 40]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
          </mesh>
          <mesh castShadow position={[0, 0, 0.015]} rotation={[0, 0, Math.PI * 0.4]}>
            <torusGeometry args={[0.23, 0.045, 16, 36, Math.PI * 1.38]} />
            <meshStandardMaterial color="#BEF264" roughness={0.35} />
          </mesh>
        </group>

        <mesh castShadow position={[0.78, 0.44, 0.06]}>
          <boxGeometry args={[0.34, 0.42, 0.04]} />
          <meshBasicMaterial map={gradeBTex} />
        </mesh>
      </group>
    );
  }

  if (activeIndex === 1) {
    // 02: 3D Green Magnifying Glass on right
    return (
      <group position={[0.76, 0.4, 0.08]} rotation={[0, 0, -0.15]}>
        <mesh castShadow>
          <torusGeometry args={[0.24, 0.044, 16, 42]} />
          <meshStandardMaterial color="#00E082" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, -0.01]}>
          <circleGeometry args={[0.21, 32]} />
          <meshBasicMaterial color="#A7F3D0" transparent opacity={0.35} />
        </mesh>
        <mesh castShadow position={[0.25, -0.25, 0]} rotation={[0, 0, Math.PI / 4]}>
          <capsuleGeometry args={[0.04, 0.25, 8, 12]} />
          <meshStandardMaterial color="#10B981" roughness={0.35} />
        </mesh>
      </group>
    );
  }

  if (activeIndex === 2) {
    // 03: 3D Color-coded Nutrition Bar Chart on right
    const bars = [
      { x: -0.2, h: 0.52, y: 0.05, col: "#FB7185" },
      { x: -0.1, h: 0.6, y: 0.02, col: "#F87171" },
      { x: 0.0, h: 0.34, y: -0.12, col: "#FDE047" },
      { x: 0.1, h: 0.2, y: -0.08, col: "#BEF264" },
      { x: 0.2, h: 0.14, y: -0.04, col: "#34D399" },
    ];
    return (
      <group position={[0.78, -0.18, 0.08]}>
        <mesh castShadow position={[0, -0.02, 0.04]}>
          <boxGeometry args={[0.6, 0.038, 0.06]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
        </mesh>
        {bars.map((b, i) => (
          <mesh castShadow key={i} position={[b.x, b.y, 0]}>
            <boxGeometry args={[0.078, b.h, 0.075]} />
            <meshStandardMaterial color={b.col} roughness={0.35} />
          </mesh>
        ))}
      </group>
    );
  }

  if (activeIndex === 3) {
    // 04: 3D ChocoCream pack on left + 3D Ragi Oat pack on right + Golden Arrow
    return (
      <group>
        <mesh castShadow position={[-0.78, 0.36, 0.06]} rotation={[0, 0.18, 0.04]}>
          <boxGeometry args={[0.5, 0.27, 0.1]} />
          <meshBasicMaterial map={chocoTex} />
        </mesh>
        <mesh castShadow position={[0.78, 0.16, 0.06]} rotation={[0, -0.18, -0.02]}>
          <boxGeometry args={[0.52, 0.28, 0.1]} />
          <meshBasicMaterial map={ragiTex} />
        </mesh>
        {/* Golden Arrow across top of phone */}
        <group position={[0.04, 0.54, 0.14]} rotation={[0, 0, -0.12]}>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 0.48, 12]} />
            <meshStandardMaterial color="#FACC15" roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0.28, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.085, 0.15, 16]} />
            <meshStandardMaterial color="#FACC15" roughness={0.3} />
          </mesh>
        </group>
      </group>
    );
  }

  // 05: 4 3D Red Hexagonal Warning Badges
  const hexPositions: [number, number, number][] = [
    [-0.78, 0.24, 0.08],
    [-0.74, -0.42, 0.08],
    [0.78, 0.52, 0.08],
    [0.8, -0.08, 0.08],
  ];
  return (
    <group>
      {hexPositions.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.045, 6]} />
            <meshStandardMaterial color="#FB636B" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <circleGeometry args={[0.2, 6]} />
            <meshBasicMaterial map={hexTextures[i]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SpinningShowcaseRig({ activeIndex }: { activeIndex: number }) {
  const rigRef = useRef<THREE.Group>(null);
  const currentRotY = useRef(0);
  const { camera } = useThree();

  const { bodyGeo, screenGeo } = useMemo(() => {
    const bShape = createRoundedRectShape(0.86, 1.74, 0.12);
    const bGeo = new THREE.ExtrudeGeometry(bShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 4,
    });
    bGeo.center();

    const sW = 0.78;
    const sH = 1.64;
    const sShape = createRoundedRectShape(sW, sH, 0.095);
    const sGeo = new THREE.ShapeGeometry(sShape, 12);
    const posAttr = sGeo.attributes.position;
    const uvs = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      uvs[i * 2] = (posAttr.getX(i) + sW / 2) / sW;
      uvs[i * 2 + 1] = (posAttr.getY(i) + sH / 2) / sH;
    }
    sGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

    return { bodyGeo: bGeo, screenGeo: sGeo };
  }, []);

  const { ctx, screenTex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 420;
    c.height = 860;
    const context = c.getContext("2d")!;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { ctx: context, screenTex: tex };
  }, []);

  useEffect(() => {
    drawFeaturePhoneScreen(ctx, activeIndex);
    screenTex.needsUpdate = true;
  }, [activeIndex, ctx, screenTex]);

  useEffect(() => {
    return () => {
      screenTex.dispose();
    };
  }, [screenTex]);

  useFrame(({ clock }, delta) => {
    const perspCam = camera as THREE.PerspectiveCamera;
    if (perspCam.isPerspectiveCamera) {
      const aspect = perspCam.aspect || 1;
      const targetFov = aspect < 0.78 ? 44 : 38;
      if (Math.abs(perspCam.fov - targetFov) > 0.1) {
        perspCam.fov = targetFov;
        perspCam.updateProjectionMatrix();
      }
    }
    if (!rigRef.current) return;
    // Smooth, unhurried 360° spin per step change (frame-rate independent)
    const targetRotY = activeIndex * Math.PI * 2;
    const damp = 1 - Math.exp(-3.0 * Math.min(delta, 0.05));
    currentRotY.current += (targetRotY - currentRotY.current) * damp;
    rigRef.current.rotation.y = currentRotY.current;
    rigRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.4) * 0.025;
  });

  return (
    <>
      <ambientLight intensity={1.7} />
      <directionalLight
        position={[2.4, 4.2, 2.0]}
        intensity={0.9}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-2}
        shadow-camera-right={2}
        shadow-camera-top={2}
        shadow-camera-bottom={-2}
      />
      <directionalLight position={[-3, 2, -3]} intensity={0.45} />

      <group ref={rigRef} scale={[0.72, 0.72, 0.72]}>
        {/* Rounded 3D Smartphone */}
        <mesh geometry={bodyGeo} castShadow>
          <meshStandardMaterial color="#3F4944" roughness={0.35} metalness={0.35} />
        </mesh>
        <mesh geometry={screenGeo} position={[0, 0, 0.041]}>
          <meshBasicMaterial map={screenTex} />
        </mesh>
        {/* Back camera bump (visible mid-spin) */}
        <mesh position={[0, 0.45, -0.042]}>
          <boxGeometry args={[0.26, 0.26, 0.015]} />
          <meshStandardMaterial color="#2C3530" roughness={0.3} metalness={0.5} />
        </mesh>

        {/* Step-specific 3D props rotating together with the phone */}
        <Step3DThemeProps activeIndex={activeIndex} />
      </group>

      {/* Real-time shadow-receiving floor plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.84, 0]}
        receiveShadow
      >
        <planeGeometry args={[6, 6]} />
        <shadowMaterial transparent opacity={0.14} />
      </mesh>
    </>
  );
}

function FloatingPillsOverlay({ activeIndex }: { activeIndex: number }) {
  const pillsByStep: Record<
    number,
    { pos: string; dotColor: string; label: string }[]
  > = {
    0: [{ pos: "left-3 sm:left-8 top-[53%]", dotColor: "#84CC16", label: "68/100 Good" }],
    1: [
      { pos: "left-3 sm:left-6 top-[34%]", dotColor: "#EF4444", label: "Palm oil High" },
      { pos: "left-3 sm:left-6 top-[56%]", dotColor: "#22C55E", label: "INS 322 Low" },
      { pos: "right-3 sm:right-6 top-[49%]", dotColor: "#EF4444", label: "Sugar High" },
      { pos: "right-3 sm:right-6 top-[68%]", dotColor: "#F97316", label: "Wheat allergen" },
    ],
    2: [
      { pos: "left-3 sm:left-6 top-[38%]", dotColor: "#EF4444", label: "Sugar 32 g High" },
      { pos: "left-3 sm:left-6 top-[55%]", dotColor: "#EAB308", label: "Fibre 1.2 g Low" },
    ],
    3: [
      { pos: "left-3 sm:left-8 top-[49%]", dotColor: "#DC2626", label: "Grade E" },
      { pos: "right-3 sm:right-10 top-[58%]", dotColor: "#22C55E", label: "Grade B" },
    ],
    4: [],
  };

  const pills = pillsByStep[activeIndex] ?? [];

  return (
    <div
      key={activeIndex}
      className="pointer-events-none absolute inset-0 z-10 animate-[fadeIn_0.45s_ease-out]"
    >
      {pills.map((pill, i) => (
        <div
          key={i}
          className={`absolute ${pill.pos} flex items-center gap-1.5 rounded-full border border-[#E5E7EB]/80 bg-white/95 px-2.5 py-1 text-[10.5px] font-semibold text-[#111827] shadow-md sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs`}
        >
          <span
            className="h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5"
            style={{ backgroundColor: pill.dotColor }}
          />
          <span>{pill.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function FeaturesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const updateActiveFromScroll = () => {
      const cards = cardRefs.current.filter(Boolean) as HTMLButtonElement[];
      if (cards.length === 0) return;

      // If scrolled near the bottom of the page, always activate the last step (05)
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveIndex(cards.length - 1);
        return;
      }

      const targetY = window.innerHeight * 0.45;
      let bestIdx = 0;
      let bestDist = Infinity;

      cards.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        const centerY = rect.top + rect.height / 2;
        const dist = Math.abs(centerY - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setActiveIndex(bestIdx);
    };

    updateActiveFromScroll();
    window.addEventListener("scroll", updateActiveFromScroll, { passive: true });
    window.addEventListener("resize", updateActiveFromScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActiveFromScroll);
      window.removeEventListener("resize", updateActiveFromScroll);
    };
  }, []);

  const activeFeature = FEATURE_STEPS[activeIndex];

  return (
    <section className="w-full bg-white px-4 pb-16 pt-14 sm:px-10 sm:pb-24 sm:pt-20 lg:px-16 lg:pb-32">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="max-w-xl">
          <span className="inline-block rounded-full bg-[var(--fs-mint-pill)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fs-green-primary)]">
            FactsScan Features
          </span>
          <h2 className="fs-h2-section mt-4 text-[var(--fs-green-heading)]">
            Everything on the pack, made simple.
          </h2>
          <p className="fs-p-lead mt-3 text-[var(--fs-text-secondary)]">
            Understand ingredients, nutrition, and personalised recommendations in
            just a few simple steps.
          </p>
        </div>

        {/* Two-Column Scroll Showcase */}
        <div className="mt-8 grid grid-cols-1 gap-8 sm:mt-12 sm:gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: 5 Feature Step Cards */}
          <div className="space-y-3.5 sm:space-y-4 lg:col-span-6">
            {FEATURE_STEPS.map((step, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all duration-300 sm:rounded-3xl sm:p-7 lg:p-8 ${isActive
                    ? "border-[var(--fs-green-bright)] bg-white shadow-[0_10px_30px_rgba(0,168,89,0.10)]"
                    : "border-[var(--fs-border-subtle)] bg-white hover:border-[#D1D5DB]"
                    }`}
                >
                  <div className="flex items-center sm:items-start flex-col sm:flex-row  gap-3.5 sm:gap-5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-extrabold transition-colors sm:h-14 sm:w-14 sm:rounded-2xl sm:text-lg ${isActive
                        ? "bg-[var(--fs-green-bright)] text-white"
                        : "bg-[var(--fs-mint-pill)] text-[var(--fs-green-primary)]"
                        }`}
                    >
                      {step.number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-full bg-[var(--fs-mint-pill)] px-3 py-1 text-[11px] font-bold text-[var(--fs-green-primary)] sm:px-3.5 sm:text-xs">
                        {step.pill}
                      </span>
                      <h3 className="fs-h3-card mt-2 text-[var(--fs-green-heading)] sm:mt-2.5">
                        {step.title}
                      </h3>
                      <p className="fs-p-body mt-1.5 text-[var(--fs-text-secondary)] sm:mt-2">
                        {step.description}
                      </p>
                      <ul className="mt-3.5 space-y-2 sm:mt-4 sm:space-y-2.5">
                        {step.bullets.map((bullet, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-2 text-[13.5px] font-medium text-[var(--fs-text-primary)] sm:items-center sm:gap-2.5 sm:text-[14.5px] lg:text-[15px]"
                          >
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--fs-green-bright)] text-[10px] font-bold text-white sm:mt-0 sm:h-5 sm:w-5 sm:text-[11px]">
                              ✓
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Sticky 3D Rotating Phone & Theme Props Showcase */}
          <div className="lg:sticky lg:top-[122px] lg:col-span-6">
            <div className="relative h-[380px] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[var(--fs-mint-card-top)] to-[var(--fs-mint-card-bottom)] shadow-inner sm:h-[480px] sm:rounded-3xl lg:h-[calc(100vh-146px)] lg:min-h-[560px] lg:max-h-[760px]">
              {/* Top-left Active Feature Pill */}
              <div className="absolute left-3.5 top-3.5 z-20 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[var(--fs-green-heading)] shadow-sm sm:left-5 sm:top-5 sm:px-4 sm:py-1.5 sm:text-xs">
                {activeFeature.title}
              </div>

              {/* Floating Pill Labels */}
              <FloatingPillsOverlay activeIndex={activeIndex} />

              {/* 3D Spinning Phone + 3D Step Props */}
              {mounted && (
                <SafeCanvas
                  fallback={
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/images/3d-fallback/feature-${activeIndex + 1}.webp`}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  }
                  shadows="percentage"
                  camera={{ position: [0, 0, 4.15], fov: 38 }}
                  gl={{ toneMapping: THREE.NoToneMapping }}
                  dpr={[1, 1.75]}
                  className="h-full w-full"
                >
                  <SpinningShowcaseRig activeIndex={activeIndex} />
                </SafeCanvas>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
