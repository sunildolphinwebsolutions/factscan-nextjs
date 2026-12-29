"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import SafeCanvas from "@/components/common/SafeCanvas";

const SCAN_PRODUCTS = [
  {
    src: "/images/61rrIhK0vNL._SL1500_.jpg",
    alt: "Yoga Bar Breakfast Protein Bar Apricot Fig",
  },
  {
    src: "/images/51xH3fQ6DqL._SL1000_.jpg",
    alt: "Kissan Fresh Tomato Ketchup",
  },
  {
    src: "/images/61b+Op2zquL._SL1080_.jpg",
    alt: "MyFitness Chocolate Peanut Butter Crunchy",
  },
  {
    src: "/images/51jz+l8ve3L._SL1080_.jpg",
    alt: "Yoga Bar Breakfast Protein Bar Blueberry Pie",
  },
] as const;

function LaserSweepMesh() {
  const beamRef = useRef<THREE.Mesh>(null);
  const auraRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Smooth vertical laser sweep across the scanner frame
    const sweepY = Math.sin(t * 2.0) * 0.92;
    if (beamRef.current) {
      beamRef.current.position.y = sweepY;
    }
    if (auraRef.current) {
      auraRef.current.position.y = sweepY;
    }
  });

  return (
    <group>
      {/* Crisp Glowing Laser Line */}
      <mesh ref={beamRef} position={[0, 0, 0.1]}>
        <boxGeometry args={[2.1, 0.036, 0.02]} />
        <meshBasicMaterial color="#00D26A" />
      </mesh>

      {/* Soft Laser Aura */}
      <mesh ref={auraRef} position={[0, 0, 0.05]}>
        <planeGeometry args={[2.1, 0.34]} />
        <meshBasicMaterial
          color="#00A651"
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default function PhoneScanner3D() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SCAN_PRODUCTS.length);
    }, 3100);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative flex h-[230px] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F4F8F5] p-3">
      {/* Corner-bracket scanner overlay */}
      <span className="pointer-events-none absolute left-3.5 top-3 z-20 h-5 w-5 rounded-tl-md border-l-[2.5px] border-t-[2.5px] border-[#00A651]" />
      <span className="pointer-events-none absolute right-3.5 top-3 z-20 h-5 w-5 rounded-tr-md border-r-[2.5px] border-t-[2.5px] border-[#00A651]" />
      <span className="pointer-events-none absolute bottom-3 left-3.5 z-20 h-5 w-5 rounded-bl-md border-b-[2.5px] border-l-[2.5px] border-[#00A651]" />
      <span className="pointer-events-none absolute bottom-3 right-3.5 z-20 h-5 w-5 rounded-br-md border-b-[2.5px] border-r-[2.5px] border-[#00A651]" />

      {/* Cycling Product Images */}
      {SCAN_PRODUCTS.map((item, idx) => {
        const isCurrent = idx === activeIdx;
        return (
          <img
            key={item.src}
            src={item.src}
            alt={item.alt}
            className={`absolute h-[196px] w-auto object-contain mix-blend-multiply transition-all duration-500 ease-out ${
              isCurrent
                ? "z-10 scale-100 opacity-100"
                : "pointer-events-none z-0 scale-95 opacity-0"
            }`}
          />
        );
      })}

      {/* Three.js Laser Scan Overlay */}
      <div className="pointer-events-none absolute inset-0 z-20">
        <SafeCanvas
          fallback={
            <div className="absolute inset-x-2 top-1/2 h-1 -translate-y-1/2 bg-[#00D26A] shadow-[0_0_0_14px_rgba(0,166,81,0.18)]" />
          }
          dpr={[1, 2]}
          camera={{ position: [0, 0, 2.6], fov: 45 }}
          gl={{ antialias: true, alpha: true }}
        >
          <LaserSweepMesh />
        </SafeCanvas>
      </div>
    </div>
  );
}
