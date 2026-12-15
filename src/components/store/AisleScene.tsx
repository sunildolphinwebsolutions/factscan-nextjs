"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  FILLER_PRODUCTS,
  HERO_CHOCO_PRODUCT,
  HERO_RAGI_PRODUCT,
  ShelfProduct,
} from "./storeData";
import {
  getAisleSignTexture,
  getPriceTagTexture,
  getProductTexture,
} from "./storeTextures";

interface ProductBoxProps {
  product: ShelfProduct;
  position: [number, number, number];
  rotationY: number;
  highlight?: "none" | "mint" | "red";
}

function ProductBox({
  product,
  position,
  rotationY,
  highlight = "none",
}: ProductBoxProps) {
  const frontTex = useMemo(() => getProductTexture(product), [product]);
  const sideMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: product.bgColor, roughness: 0.7 }),
    [product.bgColor]
  );
  const frontMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.55 }),
    [frontTex]
  );

  // BoxGeometry materials order: +X, -X, +Y, -Y, +Z (front), -Z (back)
  const materials = useMemo(
    () => [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat],
    [sideMat, frontMat]
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh material={materials} castShadow receiveShadow>
        <boxGeometry args={[product.width, product.height, product.depth]} />
      </mesh>
      {highlight !== "none" && (
        <mesh position={[0, 0, product.depth / 2 + 0.008]}>
          <planeGeometry args={[product.width + 0.09, product.height + 0.09]} />
          <meshBasicMaterial
            color={highlight === "mint" ? "#2DD4BF" : "#FCA5A5"}
            transparent
            opacity={highlight === "mint" ? 0.55 : 0.32}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

interface ShelfBayProps {
  zCenter: number;
  side: "left" | "right";
  bayIndex: number;
  isHeroBay?: boolean;
  chocoHighlight?: "none" | "mint" | "red";
  ragiHighlight?: "none" | "mint" | "red";
  ragiTaken?: boolean;
}

const SHELF_HEIGHTS = [0.42, 1.02, 1.62, 2.22];

function ShelfBay({
  zCenter,
  side,
  bayIndex,
  isHeroBay = false,
  chocoHighlight = "none",
  ragiHighlight = "none",
  ragiTaken = false,
}: ShelfBayProps) {
  const xBase = side === "left" ? -2.35 : 2.35;
  const facingRotY = side === "left" ? Math.PI / 2 : -Math.PI / 2;
  const bayWidth = 2.6;

  // Deterministic pseudo-random product layout per bay & shelf
  const shelfRows = useMemo(() => {
    return SHELF_HEIGHTS.map((y, rowIdx) => {
      if (isHeroBay && rowIdx === 2) {
        // Hero shelf: ChocoCream Delight on left (-Z when facing +X), Ragi Oat Crunch on right (+Z when facing +X)
        return {
          y,
          items: [
            {
              product: {
                ...FILLER_PRODUCTS[(bayIndex + 5) % FILLER_PRODUCTS.length],
                id: "hero-filler-left",
              },
              offset: 0.95,
              stack: 1,
            },
            { product: HERO_CHOCO_PRODUCT, offset: 0.35, stack: 1, isChoco: true },
            { product: HERO_RAGI_PRODUCT, offset: -0.58, stack: 1, isRagi: true },
          ],
          priceTags: [
            { offset: 0.95, price: 10 },
            { offset: 0.35, price: 40 },
            { offset: -0.58, price: 30 },
          ],
        };
      }

      const items: {
        product: ShelfProduct;
        offset: number;
        stack: number;
        isChoco?: boolean;
        isRagi?: boolean;
      }[] = [];
      const priceTags: { offset: number; price: number }[] = [];

      let leftEdge = -bayWidth / 2 + 0.08;
      let step = 0;
      while (leftEdge < bayWidth / 2 - 0.16) {
        const template =
          FILLER_PRODUCTS[(bayIndex * 7 + rowIdx * 5 + step * 3) % FILLER_PRODUCTS.length];
        const prod: ShelfProduct = {
          ...template,
          id: `${side}-${bayIndex}-${rowIdx}-${step}`,
        };
        if (leftEdge + prod.width > bayWidth / 2 - 0.08) break;

        const centerOffset = leftEdge + prod.width / 2;
        const stack = step % 3 === 1 && prod.height <= 0.25 ? 2 : 1;
        items.push({ product: prod, offset: centerOffset, stack });
        if (step % 2 === 0) {
          priceTags.push({ offset: centerOffset, price: prod.price });
        }
        leftEdge += prod.width + 0.06;
        step++;
      }

      return { y, items, priceTags };
    });
  }, [bayIndex, isHeroBay, side]);

  const frontEdgeX = side === "left" ? 0.32 : -0.32;

  return (
    <group position={[xBase, 0, zCenter]}>
      {/* Backboard */}
      <mesh position={[side === "left" ? -0.34 : 0.34, 1.45, 0]} receiveShadow>
        <boxGeometry args={[0.06, 2.9, bayWidth]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
      </mesh>

      {/* Upright divider */}
      <mesh position={[0, 1.45, -bayWidth / 2]} receiveShadow>
        <boxGeometry args={[0.64, 2.9, 0.05]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
      </mesh>

      {/* Front End-Cap Panel for the entrance bay */}
      {bayIndex === 0 && (
        <group position={[0, 1.45, bayWidth / 2]}>
          {/* Main sleek end-cap pillar */}
          <mesh receiveShadow>
            <boxGeometry args={[0.7, 2.96, 0.08]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
          </mesh>
          {/* Subtle inner trim */}
          <mesh position={[0, 0, 0.042]}>
            <planeGeometry args={[0.56, 2.76]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
          </mesh>
          {/* Glowing vertical LED strip */}
          <mesh position={[side === "left" ? 0.14 : -0.14, 0, 0.046]}>
            <planeGeometry args={[0.045, 2.65]} />
            <meshBasicMaterial color="#FFFDF7" />
          </mesh>
          {/* Top Green Canopy Cap */}
          <mesh position={[0, 1.43, 0.01]}>
            <boxGeometry args={[0.72, 0.24, 0.1]} />
            <meshStandardMaterial color="#00A651" roughness={0.35} />
          </mesh>
        </group>
      )}

      {/* Top Green Fascia */}
      <mesh position={[frontEdgeX, 2.88, 0]}>
        <boxGeometry args={[0.08, 0.24, bayWidth]} />
        <meshStandardMaterial color="#00A651" roughness={0.35} />
      </mesh>

      {/* Shelves + Products + Price Tags */}
      {shelfRows.map((row, idx) => (
        <group key={idx}>
          {/* Shelf board */}
          <mesh position={[0, row.y, 0]} receiveShadow>
            <boxGeometry args={[0.66, 0.05, bayWidth]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
          </mesh>

          {/* Price tags along shelf front */}
          {row.priceTags.map((tag, tIdx) => (
            <mesh
              key={tIdx}
              position={[
                side === "left" ? 0.335 : -0.335,
                row.y,
                side === "left" ? tag.offset : -tag.offset,
              ]}
              rotation={[0, facingRotY, 0]}
            >
              <planeGeometry args={[0.2, 0.055]} />
              <meshBasicMaterial map={getPriceTagTexture(tag.price)} />
            </mesh>
          ))}

          {/* Products */}
          {row.items.map((entry, pIdx) => {
            if (entry.isRagi && ragiTaken) return null;

            const zLocal = side === "left" ? entry.offset : -entry.offset;
            const xLocal = side === "left" ? 0.14 : -0.14;
            const hl = entry.isChoco
              ? chocoHighlight
              : entry.isRagi
              ? ragiHighlight
              : "none";

            return Array.from({ length: entry.stack }).map((_, sIdx) => (
              <ProductBox
                key={`${pIdx}-${sIdx}`}
                product={entry.product}
                position={[
                  xLocal,
                  row.y +
                    0.026 +
                    entry.product.height / 2 +
                    sIdx * (entry.product.height + 0.004),
                  zLocal,
                ]}
                rotationY={facingRotY}
                highlight={sIdx === 0 ? hl : "none"}
              />
            ));
          })}
        </group>
      ))}
    </group>
  );
}

interface AisleSceneProps {
  chocoHighlight: "none" | "mint" | "red";
  ragiHighlight: "none" | "mint" | "red";
  ragiTaken: boolean;
}

export default function AisleScene({
  chocoHighlight,
  ragiHighlight,
  ragiTaken,
}: AisleSceneProps) {
  const signTexFront = useMemo(
    () => getAisleSignTexture("7", "Biscuits & Cookies", "Namkeen  •  Rusk"),
    []
  );
  const signTexBack = useMemo(
    () => getAisleSignTexture("8", "Oats & Healthy Swaps", "Muesli  •  Granola"),
    []
  );
  const bayIndices = useMemo(() => Array.from({ length: 10 }, (_, i) => i), []);
  const floorGridRef = useRef<THREE.GridHelper>(null);

  useFrame(() => {
    if (floorGridRef.current) {
      floorGridRef.current.position.y = 0.002;
    }
  });

  return (
    <group>
      {/* Glossy Tile Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow>
        <planeGeometry args={[20, 44]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.22} metalness={0.05} />
      </mesh>
      <gridHelper
        ref={floorGridRef}
        args={[38, 38, "#E2E8F0", "#ECEFF3"]}
        position={[0, 0.002, -10]}
      />

      {/* Subtle contact shadows under left and right shelf rows */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.15, 0.003, -10.5]}>
        <planeGeometry args={[0.95, 26.5]} />
        <meshBasicMaterial color="#CBD5E1" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.15, 0.003, -10.5]}>
        <planeGeometry args={[0.95, 26.5]} />
        <meshBasicMaterial color="#CBD5E1" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {/* Overhead Ceiling Light Strips */}
      {[-1.15, 1.15].map((xPos, i) => (
        <mesh key={`ceil-${i}`} rotation={[Math.PI / 2, 0, 0]} position={[xPos, 3.85, -10.5]}>
          <planeGeometry args={[0.28, 26]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} />
        </mesh>
      ))}

      {/* Far-End Sunlit Storefront Glass Window */}
      <group position={[0, 1.9, -24.5]}>
        {/* Soft sunlit greenery/sky backdrop */}
        <mesh>
          <planeGeometry args={[5.2, 3.8]} />
          <meshBasicMaterial color="#E6F4EA" />
        </mesh>
        {/* Window frame mullions */}
        {[-1.3, 0, 1.3].map((xBar, i) => (
          <mesh key={`mullion-v-${i}`} position={[xBar, 0, 0.02]}>
            <boxGeometry args={[0.06, 3.8, 0.04]} />
            <meshStandardMaterial color="#E2E8F0" />
          </mesh>
        ))}
        <mesh position={[0, 0.45, 0.02]}>
          <boxGeometry args={[5.2, 0.06, 0.04]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
      </group>

      {/* Overhead Hanging Aisle Signs */}
      {[
        { zPos: -3.5, tex: signTexFront },
        { zPos: -13.5, tex: signTexBack },
      ].map(({ zPos, tex }, i) => (
        <group key={i} position={[0, 3.15, zPos]}>
          {/* Hanging rods */}
          <mesh position={[-0.45, 0.7, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.4, 8]} />
            <meshStandardMaterial color="#CBD5E1" />
          </mesh>
          <mesh position={[0.45, 0.7, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.4, 8]} />
            <meshStandardMaterial color="#CBD5E1" />
          </mesh>
          {/* Sign Board */}
          <mesh>
            <boxGeometry args={[1.65, 0.52, 0.06]} />
            <meshStandardMaterial color="#009E52" />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[1.65, 0.52]} />
            <meshBasicMaterial map={tex} />
          </mesh>
        </group>
      ))}

      {/* Left & Right Shelf Bays */}
      {bayIndices.map((idx) => {
        const zCenter = 1.2 - idx * 2.6;
        const isHeroBay = idx === 3; // zCenter = -6.6
        return (
          <group key={idx}>
            <ShelfBay zCenter={zCenter} side="left" bayIndex={idx} />
            <ShelfBay
              zCenter={zCenter}
              side="right"
              bayIndex={idx}
              isHeroBay={isHeroBay}
              chocoHighlight={isHeroBay ? chocoHighlight : "none"}
              ragiHighlight={isHeroBay ? ragiHighlight : "none"}
              ragiTaken={isHeroBay ? ragiTaken : false}
            />
          </group>
        );
      })}
    </group>
  );
}

