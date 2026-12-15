"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  drawPhoneScreen,
  getProductTexture,
  PhoneScreenMode,
} from "./storeTextures";
import { HERO_RAGI_PRODUCT } from "./storeData";

interface HandPhoneProps {
  visible: boolean;
  screenMode: PhoneScreenMode;
  /** -1 = left (ChocoCream), 0 = center, +1 = right (Ragi Oat) */
  horizontalShift: number;
  /** 0 = hidden below, 1 = raised in view */
  enterProgress: number;
}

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

export function HandHoldingPhone({
  visible,
  screenMode,
  horizontalShift,
  enterProgress,
}: HandPhoneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera, size } = useThree();

  const { phoneBodyGeo, screenGeo } = useMemo(() => {
    const bodyShape = createRoundedRectShape(0.32, 0.64, 0.045);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 4,
    });
    bodyGeo.center();

    const sW = 0.292;
    const sH = 0.608;
    const scrShape = createRoundedRectShape(sW, sH, 0.036);
    const scrGeo = new THREE.ShapeGeometry(scrShape, 12);

    // Normalize UVs to [0..1] for the rounded screen
    const posAttr = scrGeo.attributes.position;
    const uvs = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      uvs[i * 2] = (posAttr.getX(i) + sW / 2) / sW;
      uvs[i * 2 + 1] = (posAttr.getY(i) + sH / 2) / sH;
    }
    scrGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

    return { phoneBodyGeo: bodyGeo, screenGeo: scrGeo };
  }, []);

  const { canvas, ctx, screenTex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 420;
    c.height = 860;
    const context = c.getContext("2d")!;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, ctx: context, screenTex: tex };
  }, []);

  useEffect(() => {
    return () => {
      screenTex.dispose();
    };
  }, [screenTex]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;

    // Redraw phone screen (animated scan line when in scan mode)
    const isScan = screenMode === "scan-choco" || screenMode === "scan-ragi";
    const scanProg = isScan
      ? (Math.sin(clock.getElapsedTime() * 3.2) + 1) / 2
      : 0.5;
    drawPhoneScreen(ctx, screenMode, scanProg);
    screenTex.needsUpdate = true;

    if (!visible || enterProgress <= 0.01) {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    // Position relative to camera so the hand+phone always stays framed cleanly
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);

    const aspect = size.width / Math.max(1, size.height);
    const isPortrait = aspect < 0.85;
    const xOffset = isPortrait
      ? 0.06 + horizontalShift * 0.06
      : 0.28 + horizontalShift * 0.14;
    const yOffset = (isPortrait ? 0.06 : -0.14) - (1 - enterProgress) * 0.75;
    const dist = isPortrait ? 1.32 : 1.12;

    const targetPos = camera.position
      .clone()
      .addScaledVector(forward, dist)
      .addScaledVector(right, xOffset)
      .addScaledVector(up, yOffset);

    groupRef.current.position.lerp(targetPos, 0.18);
    groupRef.current.quaternion.copy(camera.quaternion);
    groupRef.current.rotateY(-0.08);
    groupRef.current.rotateZ(0.03);
  });

  // Unused canvas reference guard
  void canvas;

  return (
    <group ref={groupRef}>
      {/* Rounded Smartphone Body */}
      <mesh geometry={phoneBodyGeo} castShadow>
        <meshStandardMaterial color="#3F4944" roughness={0.38} metalness={0.35} />
      </mesh>

      {/* Rounded Smartphone Screen */}
      <mesh geometry={screenGeo} position={[0, 0, 0.014]}>
        <meshBasicMaterial map={screenTex} />
      </mesh>

      {/* Stylized 3D Hand */}
      <group position={[0.04, -0.22, -0.02]}>
        {/* Palm */}
        <mesh position={[0.04, -0.04, -0.02]}>
          <boxGeometry args={[0.28, 0.34, 0.08]} />
          <meshStandardMaterial color="#F2C59F" roughness={0.75} />
        </mesh>

        {/* Thumb (lightly gripping outer bottom-left bezel without covering UI) */}
        <mesh position={[-0.178, 0.035, 0.034]} rotation={[0, 0, -0.38]}>
          <capsuleGeometry args={[0.022, 0.085, 8, 12]} />
          <meshStandardMaterial color="#F2C59F" roughness={0.75} />
        </mesh>

        {/* 4 Fingers wrapping right edge */}
        {[0.14, 0.05, -0.04, -0.13].map((fy, idx) => (
          <mesh
            key={idx}
            position={[0.155, fy, 0.038]}
            rotation={[0, 0, Math.PI / 2 - 0.12]}
          >
            <capsuleGeometry args={[0.026, 0.09, 8, 12]} />
            <meshStandardMaterial color="#ECC099" roughness={0.75} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

interface ShoppingBasketProps {
  /** 0 = hidden below, 1 = raised in view */
  enterProgress: number;
  /** 0 = hovering above basket, 1 = settled inside basket */
  dropProgress: number;
}

export function ShoppingBasket({
  enterProgress,
  dropProgress,
}: ShoppingBasketProps) {
  const groupRef = useRef<THREE.Group>(null);
  const packRef = useRef<THREE.Group>(null);
  const { camera, size } = useThree();

  const ragiTex = useMemo(() => getProductTexture(HERO_RAGI_PRODUCT), []);
  const ragiSideMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: HERO_RAGI_PRODUCT.bgColor,
        roughness: 0.7,
      }),
    []
  );
  const ragiFrontMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: ragiTex, roughness: 0.55 }),
    [ragiTex]
  );
  const ragiMaterials = useMemo(
    () => [
      ragiSideMat,
      ragiSideMat,
      ragiSideMat,
      ragiSideMat,
      ragiFrontMat,
      ragiSideMat,
    ],
    [ragiSideMat, ragiFrontMat]
  );

  useFrame(() => {
    if (!groupRef.current) return;
    if (enterProgress <= 0.01) {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);

    const aspect = size.width / Math.max(1, size.height);
    const isPortrait = aspect < 0.85;
    const yOffset = (isPortrait ? 0.04 : -0.3) - (1 - enterProgress) * 0.75;
    const dist = isPortrait ? 1.78 : 1.52;
    const xOffset = isPortrait ? 0.02 : 0.08;
    const pos = camera.position
      .clone()
      .addScaledVector(forward, dist)
      .addScaledVector(right, xOffset)
      .addScaledVector(up, yOffset);

    groupRef.current.position.lerp(pos, 0.18);
    groupRef.current.quaternion.copy(camera.quaternion);
    groupRef.current.rotateX(0.45);
    groupRef.current.rotateY(-0.18);

    if (packRef.current) {
      const clampedDrop = Math.min(1, Math.max(0, dropProgress));
      // Arc from shelf position (above & behind basket) into the hollow basket
      const arcLift = Math.sin(clampedDrop * Math.PI) * 0.16;
      packRef.current.position.set(
        0.04 * (1 - clampedDrop),
        0.58 * (1 - clampedDrop) + 0.04 * clampedDrop + arcLift,
        -0.28 * (1 - clampedDrop)
      );
      packRef.current.rotation.set(
        0.15 + clampedDrop * 0.35,
        0.18 * (1 - clampedDrop),
        -0.38 + clampedDrop * 0.52
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* Hollow Coral-Red Basket: Bottom + 4 Walls */}
      {/* Bottom floor */}
      <mesh position={[0, -0.13, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.024, 0.42]} />
        <meshStandardMaterial color="#E86460" roughness={0.65} />
      </mesh>
      {/* Front wall */}
      <mesh position={[0, 0, 0.198]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.28, 0.024]} />
        <meshStandardMaterial color="#F2726F" roughness={0.6} />
      </mesh>
      {/* Back wall */}
      <mesh position={[0, 0, -0.198]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.28, 0.024]} />
        <meshStandardMaterial color="#EC6864" roughness={0.6} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-0.268, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.024, 0.28, 0.42]} />
        <meshStandardMaterial color="#EE6B67" roughness={0.6} />
      </mesh>
      {/* Right wall */}
      <mesh position={[0.268, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.024, 0.28, 0.42]} />
        <meshStandardMaterial color="#EE6B67" roughness={0.6} />
      </mesh>

      {/* Handle */}
      <mesh position={[0, 0.14, 0]} rotation={[0.42, 0, 0]}>
        <torusGeometry args={[0.21, 0.018, 10, 28, Math.PI]} />
        <meshStandardMaterial color="#4B5563" roughness={0.5} />
      </mesh>

      {/* Ragi Oat Crunch dropping into basket */}
      <group ref={packRef} position={[0, 0.58, -0.28]} scale={[0.5, 0.5, 0.5]}>
        <mesh material={ragiMaterials} castShadow>
          <boxGeometry
            args={[
              HERO_RAGI_PRODUCT.width,
              HERO_RAGI_PRODUCT.height,
              HERO_RAGI_PRODUCT.depth,
            ]}
          />
        </mesh>
      </group>
    </group>
  );
}

