"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

function createPhoneScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // White screen background
  ctx.fillStyle = "#F7FAF8";
  ctx.fillRect(0, 0, 512, 1024);

  // Green header
  ctx.fillStyle = "#00A651";
  ctx.fillRect(0, 0, 512, 148);

  // Status bar
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("9:41", 32, 38);

  // App header title
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("FactsScan", 76, 108);
  ctx.font = "14px sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText("See beyond the label", 76, 128);

  // Yellow lemon avatar in header
  ctx.fillStyle = "#FFE14D";
  ctx.beginPath();
  ctx.arc(46, 108, 18, 0, Math.PI * 2);
  ctx.fill();

  // Coin badge
  ctx.fillStyle = "#FACC15";
  ctx.beginPath();
  ctx.roundRect(410, 88, 74, 34, 17);
  ctx.fill();
  ctx.fillStyle = "#422006";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("143", 434, 111);

  // Hi, Lemon card
  ctx.fillStyle = "#E6F6EC";
  ctx.beginPath();
  ctx.roundRect(24, 170, 464, 108, 18);
  ctx.fill();
  ctx.fillStyle = "#0A5C2B";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("Hi, Lemon", 42, 208);
  ctx.fillStyle = "#4A5E52";
  ctx.font = "16px sans-serif";
  ctx.fillText("Here's your personalised daily", 42, 236);
  ctx.fillText("nutrition guide", 42, 258);

  // Daily Nutrition Guide heading
  ctx.fillStyle = "#14261B";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("Daily", 24, 316);
  ctx.fillStyle = "#00A651";
  ctx.fillText("Nutrition Guide", 80, 316);

  // 8 Mini Nutrition Tiles
  const tiles = [
    ["Energy", "2000 Kcal"],
    ["Protein", "83 g"],
    ["Carbs", "240 g"],
    ["Sugar", "25 g"],
    ["Fat", "62 g"],
    ["Saturated Fat", "16 g"],
    ["Sodium", "1500 mg"],
    ["Fiber", "30 g"],
  ];

  tiles.forEach(([label, val], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 24 + col * 238;
    const y = 336 + row * 74;

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(x, y, 224, 62, 12);
    ctx.fill();
    ctx.strokeStyle = "#E2ECE6";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#5A7063";
    ctx.font = "14px sans-serif";
    ctx.fillText(label, x + 46, y + 25);

    ctx.fillStyle = "#14261B";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(val, x + 46, y + 48);

    // Small green dot icon
    ctx.fillStyle = "#D1FAE5";
    ctx.beginPath();
    ctx.arc(x + 24, y + 31, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // Lighter Choices, Smarter Bites card
  ctx.fillStyle = "#F5EDE2";
  ctx.beginPath();
  ctx.roundRect(24, 650, 464, 260, 20);
  ctx.fill();

  ctx.fillStyle = "#451A03";
  ctx.font = "bold 21px sans-serif";
  ctx.fillText("Lighter Choices, Smarter", 42, 688);
  ctx.fillText("Bites", 42, 714);

  // 2 Product cards inside
  [0, 1].forEach((col) => {
    const px = 40 + col * 222;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(px, 736, 208, 156, 14);
    ctx.fill();

    ctx.fillStyle = col === 0 ? "#FDE68A" : "#C4B5FD";
    ctx.beginPath();
    ctx.roundRect(px + 54, 750, 100, 74, 10);
    ctx.fill();

    ctx.fillStyle = "#14261B";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(col === 0 ? "Super Oats Chilla" : "Masala Khakhra", px + 16, 852);
    ctx.fillStyle = "#00A651";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(col === 0 ? "78/100 · Good" : "42/100 · Moderate", px + 16, 874);
  });

  // Bottom navigation bar
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 938, 512, 86);
  ctx.fillStyle = "#00A651";
  ctx.beginPath();
  ctx.arc(256, 976, 26, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function FloatingPhone() {
  const groupRef = useRef<THREE.Group>(null);
  const screenTexture = useMemo(() => createPhoneScreenTexture(), []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = 0.28 + Math.sin(t * 1.5) * 0.08;
    groupRef.current.rotation.y = 0.26 + Math.sin(t * 0.9) * 0.06;
    groupRef.current.rotation.z = 0.02 + Math.cos(t * 1.1) * 0.015;
  });

  return (
    <group ref={groupRef} position={[-1.1, 0.28, 0]}>
      {/* Phone Body */}
      <RoundedBox args={[1.45, 2.85, 0.14]} radius={0.14} smoothness={4}>
        <meshStandardMaterial color="#3B4F43" roughness={0.35} metalness={0.25} />
      </RoundedBox>

      {/* Screen */}
      <mesh position={[0, 0, 0.073]}>
        <planeGeometry args={[1.31, 2.68]} />
        <meshBasicMaterial map={screenTexture} />
      </mesh>

      {/* Top Notch */}
      <RoundedBox
        args={[0.42, 0.08, 0.02]}
        radius={0.03}
        position={[0, 1.28, 0.076]}
      >
        <meshStandardMaterial color="#111827" roughness={0.5} />
      </RoundedBox>
    </group>
  );
}

function WavingLemonMascot() {
  const mascotRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (mascotRef.current) {
      mascotRef.current.position.y = -0.35 + Math.sin(t * 2.0) * 0.04;
      mascotRef.current.rotation.y = -0.18 + Math.sin(t * 0.8) * 0.04;
    }
    if (rightArmRef.current) {
      // Friendly wave motion
      rightArmRef.current.rotation.z = 0.65 + Math.sin(t * 4.5) * 0.36;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = -0.65 + Math.sin(t * 2.0) * 0.08;
    }
  });

  return (
    <group ref={mascotRef} position={[0.92, -0.35, 0.22]}>
      {/* Main Yellow Lemon Body */}
      <mesh scale={[1.0, 0.96, 0.92]}>
        <sphereGeometry args={[0.92, 40, 40]} />
        <meshStandardMaterial color="#FFF056" roughness={0.58} metalness={0.02} />
      </mesh>

      {/* Top Lemon Nub */}
      <mesh position={[0.04, 0.92, 0]}>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial color="#FFF056" roughness={0.55} />
      </mesh>

      {/* Two Mint-Green Leaves */}
      <mesh position={[-0.14, 1.07, 0]} rotation={[0, 0, 0.65]} scale={[0.9, 0.4, 0.2]}>
        <sphereGeometry args={[0.26, 20, 20]} />
        <meshStandardMaterial color="#A7F3A0" roughness={0.45} />
      </mesh>
      <mesh position={[0.26, 1.06, 0]} rotation={[0, 0, -0.55]} scale={[1.0, 0.42, 0.2]}>
        <sphereGeometry args={[0.26, 20, 20]} />
        <meshStandardMaterial color="#86EFAC" roughness={0.45} />
      </mesh>

      {/* Glasses Frames */}
      <group position={[0, 0.14, 0.84]}>
        <mesh position={[-0.28, 0, 0]}>
          <torusGeometry args={[0.22, 0.036, 16, 36]} />
          <meshStandardMaterial color="#9C8466" roughness={0.4} />
        </mesh>
        <mesh position={[0.28, 0, 0]}>
          <torusGeometry args={[0.22, 0.036, 16, 36]} />
          <meshStandardMaterial color="#9C8466" roughness={0.4} />
        </mesh>
        {/* Bridge */}
        <mesh position={[0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.024, 0.16, 12]} />
          <meshStandardMaterial color="#9C8466" roughness={0.4} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.27, 0, -0.02]}>
          <sphereGeometry args={[0.085, 20, 20]} />
          <meshStandardMaterial color="#3E2723" roughness={0.2} />
        </mesh>
        <mesh position={[0.27, 0, -0.02]}>
          <sphereGeometry args={[0.085, 20, 20]} />
          <meshStandardMaterial color="#3E2723" roughness={0.2} />
        </mesh>
        {/* Eye Highlights */}
        <mesh position={[-0.24, 0.03, 0.05]}>
          <sphereGeometry args={[0.025, 12, 12]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.3, 0.03, 0.05]}>
          <sphereGeometry args={[0.025, 12, 12]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Cute Coral Smile */}
      <mesh position={[0, -0.18, 0.84]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.13, 0.032, 12, 24, Math.PI]} />
        <meshStandardMaterial color="#E5845C" roughness={0.4} />
      </mesh>

      {/* Waving Right Arm */}
      <group ref={rightArmRef} position={[0.85, 0.05, 0.05]}>
        <mesh position={[0.26, 0.14, 0]} rotation={[0, 0, -1.05]}>
          <capsuleGeometry args={[0.055, 0.42, 8, 16]} />
          <meshStandardMaterial color="#FFF056" roughness={0.5} />
        </mesh>
        <mesh position={[0.5, 0.28, 0]}>
          <sphereGeometry args={[0.11, 18, 18]} />
          <meshStandardMaterial color="#FFF056" roughness={0.5} />
        </mesh>
      </group>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.85, -0.02, 0.1]}>
        <mesh position={[-0.22, -0.14, 0]} rotation={[0, 0, 0.95]}>
          <capsuleGeometry args={[0.055, 0.4, 8, 16]} />
          <meshStandardMaterial color="#FFF056" roughness={0.5} />
        </mesh>
        <mesh position={[-0.42, -0.28, 0]}>
          <sphereGeometry args={[0.11, 18, 18]} />
          <meshStandardMaterial color="#FFF056" roughness={0.5} />
        </mesh>
      </group>

      {/* Legs & Mint-Green Shoes */}
      {[-0.28, 0.28].map((xPos) => (
        <group key={xPos} position={[xPos, -0.94, 0.04]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.34, 14]} />
            <meshStandardMaterial color="#FFF056" roughness={0.5} />
          </mesh>
          {/* Mint Shoe Top */}
          <mesh position={[0, -0.2, 0.06]} scale={[1.1, 0.72, 1.45]}>
            <sphereGeometry args={[0.14, 20, 20]} />
            <meshStandardMaterial color="#6EE7B7" roughness={0.35} />
          </mesh>
          {/* White Sole */}
          <mesh position={[0, -0.26, 0.06]} scale={[1.14, 0.35, 1.5]}>
            <sphereGeometry args={[0.14, 20, 20]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface FruitParticle {
  position: [number, number, number];
  color: string;
  scale: [number, number, number];
  speed: number;
  phase: number;
}

const FRUIT_PARTICLES: FruitParticle[] = [
  { position: [-2.2, 1.85, -0.4], color: "#FDE68A", scale: [0.16, 0.24, 0.16], speed: 1.1, phase: 0.2 },
  { position: [-1.75, 1.42, 0.3], color: "#FCA5A5", scale: [0.12, 0.12, 0.12], speed: 1.4, phase: 1.1 },
  { position: [-0.85, 2.05, -0.5], color: "#D9F99D", scale: [0.18, 0.1, 0.12], speed: 0.9, phase: 2.3 },
  { position: [1.65, 2.1, -0.3], color: "#FCA5A5", scale: [0.12, 0.12, 0.12], speed: 1.3, phase: 0.7 },
  { position: [1.75, 1.35, 0.25], color: "#D9F99D", scale: [0.18, 0.11, 0.13], speed: 1.0, phase: 1.9 },
  { position: [2.25, 0.55, -0.2], color: "#FDBA74", scale: [0.18, 0.11, 0.13], speed: 1.2, phase: 2.8 },
  { position: [2.35, -0.2, 0.1], color: "#BEF264", scale: [0.16, 0.1, 0.12], speed: 1.15, phase: 0.5 },
  { position: [-2.3, -0.1, 0.2], color: "#FEF08A", scale: [0.11, 0.11, 0.11], speed: 1.5, phase: 1.4 },
  { position: [-2.15, -1.1, 0.3], color: "#FDE68A", scale: [0.18, 0.11, 0.14], speed: 1.0, phase: 2.1 },
  { position: [0.15, 0.45, -0.3], color: "#FDE68A", scale: [0.16, 0.1, 0.12], speed: 1.3, phase: 0.9 },
  { position: [-0.15, -1.35, 0.35], color: "#FCA5A5", scale: [0.11, 0.11, 0.11], speed: 1.4, phase: 2.6 },
  { position: [-0.85, -1.45, 0.25], color: "#D9F99D", scale: [0.16, 0.1, 0.12], speed: 1.2, phase: 1.7 },
];

function FloatingFruits() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const p = FRUIT_PARTICLES[idx];
      if (!p) return;
      child.position.y = p.position[1] + Math.sin(t * p.speed + p.phase) * 0.14;
      child.rotation.x = t * 0.4 * p.speed + p.phase;
      child.rotation.z = t * 0.3 * p.speed;
    });
  });

  return (
    <group ref={groupRef}>
      {FRUIT_PARTICLES.map((p, idx) => (
        <mesh key={idx} position={p.position} scale={p.scale}>
          <sphereGeometry args={[1, 18, 18]} />
          <meshStandardMaterial color={p.color} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

export default function HealthMattersScene() {
  return (
    <div className="h-[380px] w-full sm:h-[460px] lg:h-[500px]">
      <Canvas
        camera={{ position: [0, 0.15, 5.4], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.05} />
        <directionalLight position={[4, 6, 5]} intensity={1.35} />
        <directionalLight position={[-4, 2, 3]} intensity={0.65} color="#ECFDF5" />

        <FloatingPhone />
        <WavingLemonMascot />
        <FloatingFruits />

        <ContactShadows
          position={[0, -1.65, 0]}
          opacity={0.2}
          scale={7.2}
          blur={2.4}
          far={3}
          color="#14261B"
        />
      </Canvas>
    </div>
  );
}

