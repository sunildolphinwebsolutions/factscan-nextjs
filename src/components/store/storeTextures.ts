import * as THREE from "three";
import { ShelfProduct } from "./storeData";

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#111827";
  const bars = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1, 2];
  let cx = x + 6;
  const maxX = x + w - 6;
  let i = 0;
  while (cx < maxX) {
    const bw = bars[i % bars.length];
    if (i % 2 === 0 && cx + bw <= maxX) {
      ctx.fillRect(cx, y + 6, bw * 1.6, h - 12);
    }
    cx += bw * 2.2;
    i++;
  }
}

export function getProductTexture(product: ShelfProduct): THREE.CanvasTexture {
  const key = `prod-${product.id}-${product.name}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [canvas, ctx] = createCanvas(512, 320);

  if (product.isHeroChoco) {
    // ChocoCream Delight
    ctx.fillStyle = "#582C1D";
    ctx.fillRect(0, 0, 512, 320);

    // Top red banner
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(0, 0, 512, 58);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 26px system-ui, -apple-system, sans-serif";
    ctx.fillText("Wholesome goodness!", 24, 38);

    // Brand title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 54px system-ui, -apple-system, sans-serif";
    ctx.fillText("ChocoCream", 24, 132);

    ctx.fillStyle = "#FCD34D";
    ctx.font = "700 32px system-ui, -apple-system, sans-serif";
    ctx.fillText("Delight", 24, 178);

    ctx.fillStyle = "#F5E6D3";
    ctx.font = "500 18px system-ui, -apple-system, sans-serif";
    ctx.fillText("Chocolate cream sandwich  120 g", 24, 286);

    // Sandwich cookie illustration
    const drawSandwichCookie = (cx: number, cy: number) => {
      ctx.fillStyle = "#26120B";
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FAF5EE";
      ctx.fillRect(cx - 42, cy - 5, 84, 10);
    };
    drawSandwichCookie(372, 165);
    drawSandwichCookie(424, 165);

    // Barcode
    drawBarcode(ctx, 412, 224, 78, 72);
  } else if (product.isHeroRagi) {
    // Ragi Oat Crunch
    ctx.fillStyle = "#EFEAD4";
    ctx.fillRect(0, 0, 512, 320);

    // Left vertical green strip
    ctx.fillStyle = "#3A7D3B";
    ctx.fillRect(0, 0, 18, 320);

    // Top green banner
    ctx.fillStyle = "#3A7D3B";
    ctx.fillRect(0, 0, 512, 56);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 25px system-ui, -apple-system, sans-serif";
    ctx.fillText("Wholesome goodness!", 36, 36);

    // Brand title
    ctx.fillStyle = "#14532D";
    ctx.font = "800 52px system-ui, -apple-system, sans-serif";
    ctx.fillText("Ragi Oat", 44, 138);

    ctx.fillStyle = "#854D0E";
    ctx.font = "700 30px system-ui, -apple-system, sans-serif";
    ctx.fillText("Crunch", 44, 182);

    ctx.fillStyle = "#3F4A3C";
    ctx.font = "500 18px system-ui, -apple-system, sans-serif";
    ctx.fillText("Ragi & oats biscuits  150 g", 44, 286);

    // Two oat cookies
    const drawOatCookie = (cx: number, cy: number) => {
      ctx.fillStyle = "#7B4B32";
      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5C3522";
      for (const [ox, oy] of [
        [-12, -10],
        [10, -14],
        [4, 12],
        [-15, 10],
        [16, 4],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawOatCookie(344, 162);
    drawOatCookie(392, 174);

    // Barcode
    drawBarcode(ctx, 412, 224, 78, 72);
  } else {
    // Generic shelf product
    ctx.fillStyle = product.bgColor;
    ctx.fillRect(0, 0, 512, 320);

    // Subtle top highlight band
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(0, 0, 512, 24);

    // Biscuit graphics on right
    const cx = 390;
    const cy = 200;
    ctx.fillStyle = product.accentColor || "#DFB883";
    for (const [dx, dy] of [
      [-28, 12],
      [18, -14],
      [40, 26],
    ]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      for (const [px, py] of [
        [-12, -10],
        [12, -10],
        [0, 12],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + dx + px, cy + dy + py, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = product.accentColor || "#DFB883";
    }

    // Text
    ctx.fillStyle = product.textColor || "#FFFFFF";
    ctx.font = "800 48px system-ui, -apple-system, sans-serif";
    ctx.fillText(product.name, 26, 105);

    ctx.font = "500 26px system-ui, -apple-system, sans-serif";
    ctx.globalAlpha = 0.88;
    ctx.fillText(product.subtitle, 26, 152);
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getPriceTagTexture(price: number): THREE.CanvasTexture {
  const key = `price-${price}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [canvas, ctx] = createCanvas(160, 56);
  ctx.fillStyle = "#FDE047";
  ctx.fillRect(0, 0, 160, 56);

  ctx.fillStyle = "#111827";
  ctx.font = "800 34px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`₹${price}`, 80, 29);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getAisleSignTexture(
  aisleNumber = "7",
  title = "Biscuits & Cookies",
  subtitle = "Namkeen  •  Rusk"
): THREE.CanvasTexture {
  const key = `aisle-sign-${aisleNumber}-${title}-${subtitle}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [canvas, ctx] = createCanvas(640, 200);
  ctx.fillStyle = "#009E52";
  ctx.fillRect(0, 0, 640, 200);

  // Subtle top highlight
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(0, 0, 640, 10);

  // Big Aisle Number
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 108px system-ui, -apple-system, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(aisleNumber, 42, 106);

  // Title & Subtitle
  ctx.font = "700 44px system-ui, -apple-system, sans-serif";
  ctx.fillText(title, 142, 76);

  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.font = "500 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(subtitle, 142, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export type PhoneScreenMode =
  | "home"
  | "scan-choco"
  | "result-choco"
  | "scan-ragi"
  | "result-ragi"
  | "compare";

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawStatusBar(ctx: CanvasRenderingContext2D, W: number) {
  // Dynamic Island
  ctx.fillStyle = "#09090B";
  roundRectPath(ctx, W / 2 - 46, 14, 92, 24, 12);
  ctx.fill();

  // Time
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 17px system-ui, -apple-system, sans-serif";
  ctx.fillText("9:41", 30, 32);

  // Signal bars
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(W - 92 + i * 5, 29 - i * 2.5, 3.2, 4 + i * 2.5);
  }
  // Battery
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, W - 56, 20, 24, 12, 3);
  ctx.stroke();
  ctx.fillRect(W - 54, 22, 18, 8);
  ctx.fillRect(W - 31, 24, 2, 4);
}

function drawGradeRibbon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  grade: string,
  color: string
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w / 2, y + h - 10);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  // Top white GRADE label pill
  ctx.fillStyle = "#FFFFFF";
  roundRectPath(ctx, x + 5, y + 5, w - 10, 18, 3);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = "800 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GRADE", x + w / 2, y + 18);

  // Big Grade Letter
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 34px system-ui, sans-serif";
  ctx.fillText(grade, x + w / 2, y + 54);
  ctx.textAlign = "left";
}

function drawVegIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.strokeStyle = "#16A34A";
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, x, y, 18, 18, 3);
  ctx.stroke();
  ctx.fillStyle = "#16A34A";
  ctx.beginPath();
  ctx.arc(x + 9, y + 9, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPhoneScreen(
  ctx: CanvasRenderingContext2D,
  mode: PhoneScreenMode,
  scanLineProgress = 0.5
) {
  const W = 420;
  const H = 860;
  ctx.clearRect(0, 0, W, H);

  if (mode === "home") {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, W, H);

    // Green Header
    ctx.fillStyle = "#00A859";
    ctx.fillRect(0, 0, W, 112);
    drawStatusBar(ctx, W);

    // Brand + Coins
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.arc(38, 78, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillText("FactsScan", 60, 82);
    ctx.font = "500 9px system-ui, sans-serif";
    ctx.fillText("See Beyond the Label", 60, 94);

    // Search + Bell + Coin Pill
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(276, 78, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#FEF3C7";
    roundRectPath(ctx, 326, 65, 72, 26, 13);
    ctx.fill();
    ctx.fillStyle = "#B45309";
    ctx.font = "700 14px system-ui, sans-serif";
    ctx.fillText("143", 358, 83);

    // Hi, Lemon card
    ctx.fillStyle = "#ECFDF5";
    roundRectPath(ctx, 18, 128, W - 36, 86, 14);
    ctx.fill();
    ctx.fillStyle = "#059669";
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText("Hi, Lemon", 34, 158);
    ctx.fillStyle = "#4B5563";
    ctx.font = "500 13px system-ui, sans-serif";
    ctx.fillText("Here's your personalised daily nutrition", 34, 180);
    ctx.fillText("guide", 34, 198);
    // Lemon mascot circle
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.arc(356, 172, 22, 0, Math.PI * 2);
    ctx.fill();

    // Daily Nutrition Guide
    ctx.fillStyle = "#111827";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("Daily", 22, 246);
    ctx.fillStyle = "#059669";
    ctx.fillText("Nutrition Guide", 68, 246);

    const nutrients = [
      ["Energy", "2000 Kcal"],
      ["Protein", "83 g"],
      ["Carbs", "240 g"],
      ["Sugar", "25 g"],
      ["Fat", "62 g"],
      ["Saturated Fat", "16 g"],
      ["Sodium", "1500 mg"],
      ["Fiber", "30 g"],
    ];
    nutrients.forEach(([label, val], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const nx = 20 + col * 194;
      const ny = 264 + row * 68;
      ctx.fillStyle = "#FFFFFF";
      roundRectPath(ctx, nx, ny, 184, 58, 12);
      ctx.fill();
      ctx.fillStyle = "#DCFCE7";
      ctx.beginPath();
      ctx.arc(nx + 24, ny + 29, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6B7280";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(label, nx + 48, ny + 23);
      ctx.fillStyle = "#111827";
      ctx.font = "700 14px system-ui, sans-serif";
      ctx.fillText(val, nx + 48, ny + 43);
    });

    // Lighter Choices banner
    ctx.fillStyle = "#FEF3C7";
    roundRectPath(ctx, 18, 552, W - 36, 210, 14);
    ctx.fill();
    ctx.fillStyle = "#B45309";
    ctx.font = "700 16px system-ui, sans-serif";
    ctx.fillText("Lighter Choices, Smarter", 34, 582);
    ctx.fillText("Bites", 34, 602);
    [0, 1].forEach((idx) => {
      const cx = 30 + idx * 184;
      ctx.fillStyle = "#FFFFFF";
      roundRectPath(ctx, cx, 622, 174, 126, 12);
      ctx.fill();
      ctx.fillStyle = idx === 0 ? "#FDE68A" : "#C4B5FD";
      roundRectPath(ctx, cx + 44, 634, 86, 52, 8);
      ctx.fill();
      ctx.fillStyle = "#111827";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(
        idx === 0 ? "Super Oats Chilla" : "Masala Khakhra",
        cx + 16,
        708
      );
      ctx.fillStyle = "#D97706";
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.fillText(idx === 0 ? "46/100 Moderate" : "42/100 Moderate", cx + 16, 730);
    });

    // Bottom Tab Bar
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 782, W, 78);
    ctx.fillStyle = "#00A859";
    ctx.beginPath();
    ctx.arc(W / 2, 810, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(W / 2 - 12, 800, 24, 20);
    ctx.fillStyle = "#6B7280";
    ctx.font = "500 10px system-ui, sans-serif";
    ctx.fillText("Home", 34, 842);
    ctx.fillStyle = "#00A859";
    ctx.fillText("Personalisation", 92, 842);
    ctx.fillStyle = "#6B7280";
    ctx.fillText("Scan Insights", 268, 842);
    ctx.fillText("Profile", 356, 842);
    return;
  }

  if (mode === "scan-choco" || mode === "scan-ragi") {
    const isChoco = mode === "scan-choco";
    ctx.fillStyle = "#2E3330";
    ctx.fillRect(0, 0, W, H);

    // Simulated camera preview of the product pack
    ctx.save();
    ctx.fillStyle = "#F5F5F0";
    ctx.fillRect(0, 210, W, 380);

    if (isChoco) {
      ctx.fillStyle = "#582C1D";
      ctx.fillRect(10, 240, 390, 260);
      ctx.fillStyle = "#DC2626";
      ctx.fillRect(10, 240, 390, 52);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText("Wholesome goodness!", 24, 274);
      ctx.font = "800 44px system-ui, sans-serif";
      ctx.fillText("ChocoCream", 24, 344);
      ctx.fillStyle = "#FCD34D";
      ctx.font = "700 24px system-ui, sans-serif";
      ctx.fillText("Delight", 24, 382);
      ctx.fillStyle = "#26120B";
      ctx.beginPath();
      ctx.arc(320, 385, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FAF5EE";
      ctx.fillRect(280, 380, 80, 10);
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(110, 520, 190, 44);
      ctx.fillStyle = "#111827";
      ctx.font = "800 32px system-ui, sans-serif";
      ctx.fillText("₹40", 175, 552);
    } else {
      ctx.fillStyle = "#EFEAD4";
      ctx.fillRect(10, 240, 390, 260);
      ctx.fillStyle = "#3A7D3B";
      ctx.fillRect(10, 240, 390, 52);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText("Wholesome goodness!", 24, 274);
      ctx.fillStyle = "#14532D";
      ctx.font = "800 46px system-ui, sans-serif";
      ctx.fillText("Ragi Oat", 24, 348);
      ctx.fillStyle = "#854D0E";
      ctx.font = "700 26px system-ui, sans-serif";
      ctx.fillText("Crunch", 24, 386);
      ctx.fillStyle = "#7B4B32";
      ctx.beginPath();
      ctx.arc(325, 395, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(110, 520, 190, 44);
      ctx.fillStyle = "#111827";
      ctx.font = "800 32px system-ui, sans-serif";
      ctx.fillText("₹30", 175, 552);
    }
    ctx.restore();

    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.fillRect(0, 0, W, 210);
    ctx.fillRect(0, 590, W, H - 590);

    drawStatusBar(ctx, W);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.fillText("Scan Barcode", 142, 102);

    const bx = 56;
    const by = 240;
    const bw = 308;
    const bh = 280;
    const bl = 38;
    ctx.strokeStyle = "#22C55E";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(bx, by + bl);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + bl, by);
    ctx.moveTo(bx + bw - bl, by);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx + bw, by + bl);
    ctx.moveTo(bx, by + bh - bl);
    ctx.lineTo(bx, by + bh);
    ctx.lineTo(bx + bl, by + bh);
    ctx.moveTo(bx + bw - bl, by + bh);
    ctx.lineTo(bx + bw, by + bh);
    ctx.lineTo(bx + bw, by + bh - bl);
    ctx.stroke();

    const ly = by + 20 + scanLineProgress * (bh - 40);
    ctx.strokeStyle = "#34D399";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 12, ly);
    ctx.lineTo(bx + bw - 12, ly);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = "500 18px system-ui, sans-serif";
    ctx.fillText("Hold the barcode inside the frame", 72, 740);
    return;
  }

  // App Background for Results & Compare
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(0, 0, W, H);

  // Green App Header
  ctx.fillStyle = "#00A859";
  ctx.fillRect(0, 0, W, 146);
  drawStatusBar(ctx, W);

  if (mode === "compare") {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 24px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Compare", W / 2, 102);
    ctx.textAlign = "left";

    // Left Card: ChocoCream E
    ctx.fillStyle = "#FFFFFF";
    roundRectPath(ctx, 20, 168, 182, 234, 16);
    ctx.fill();
    ctx.strokeStyle = "#E5E7EB";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#582C1D";
    roundRectPath(ctx, 62, 188, 98, 56, 8);
    ctx.fill();
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(62, 188, 98, 14);
    ctx.fillStyle = "#111827";
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.fillText("ChocoCream Delight", 32, 272);
    ctx.font = "800 32px system-ui, sans-serif";
    ctx.fillText("12", 42, 330);
    ctx.fillStyle = "#6B7280";
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText("/100", 42, 350);
    drawGradeRibbon(ctx, 118, 294, 58, 72, "E", "#DC2626");

    // Right Card: Ragi Oat B
    ctx.fillStyle = "#FFFFFF";
    roundRectPath(ctx, 218, 168, 182, 234, 16);
    ctx.fill();
    ctx.strokeStyle = "#16A34A";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#EFEAD4";
    roundRectPath(ctx, 260, 188, 98, 56, 8);
    ctx.fill();
    ctx.fillStyle = "#3A7D3B";
    ctx.fillRect(260, 188, 98, 14);
    ctx.fillStyle = "#111827";
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.fillText("Ragi Oat", 276, 272);
    ctx.font = "800 32px system-ui, sans-serif";
    ctx.fillText("68", 240, 330);
    ctx.fillStyle = "#6B7280";
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText("/100", 240, 350);
    drawGradeRibbon(ctx, 316, 294, 58, 72, "B", "#84CC16");

    // Nutrient Pill Rows
    const rows = [
      ["Sugar", "32 g", "12 g"],
      ["Saturated fat", "11 g", "4 g"],
      ["Fibre", "1.2 g", "7.5 g"],
      ["Added colour", "Yes", "None"],
    ];
    rows.forEach(([label, leftVal, rightVal], idx) => {
      const y = 424 + idx * 52;
      ctx.fillStyle = "#F1F5F9";
      roundRectPath(ctx, 20, y, W - 40, 42, 10);
      ctx.fill();
      ctx.fillStyle = "#374151";
      ctx.font = "600 16px system-ui, sans-serif";
      ctx.fillText(label, 34, y + 27);

      ctx.fillStyle = "#DC2626";
      ctx.font = "700 16px system-ui, sans-serif";
      ctx.fillText(leftVal, 232, y + 27);

      ctx.fillStyle = "#16A34A";
      ctx.fillText(rightVal, 336, y + 27);
    });

    // Better choice callout
    ctx.fillStyle = "#ECFDF5";
    roundRectPath(ctx, 20, 646, W - 40, 82, 14);
    ctx.fill();
    ctx.strokeStyle = "#A7F3D0";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.arc(54, 687, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#14532D";
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText("Better choice", 84, 678);
    ctx.fillStyle = "#1F2937";
    ctx.font = "500 16px system-ui, sans-serif";
    ctx.fillText("Ragi Oat Crunch, Grade B", 84, 704);

    // Bottom buttons
    ctx.fillStyle = "#FFFFFF";
    roundRectPath(ctx, 20, 764, 174, 52, 12);
    ctx.fill();
    ctx.strokeStyle = "#16A34A";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#16A34A";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText("Report a Problem", 42, 796);

    ctx.fillStyle = "#16A34A";
    roundRectPath(ctx, 208, 764, 192, 52, 12);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("Buy Now", 268, 796);
    return;
  }

  // Result screens (ChocoCream Grade E or Ragi Oat Grade B)
  const isChoco = mode === "result-choco";

  // Top nav icons: Back circle, Star, Share
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(44, 78, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#00A859";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(48, 70);
  ctx.lineTo(39, 78);
  ctx.lineTo(48, 86);
  ctx.stroke();

  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(328, 78, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(374, 78, 10, 0, Math.PI * 2);
  ctx.stroke();

  // Tabs
  ctx.fillStyle = "#FFFFFF";
  roundRectPath(ctx, 22, 108, 180, 42, 10);
  ctx.fill();
  ctx.fillStyle = "#00A859";
  ctx.font = "700 17px system-ui, sans-serif";
  ctx.fillText("Basic Info", 70, 134);

  ctx.fillStyle = "#F0FDF4";
  roundRectPath(ctx, 214, 114, 184, 34, 10);
  ctx.fill();
  ctx.fillStyle = "#00A859";
  ctx.fillText("For You", 274, 136);

  // Orange PRO pill
  ctx.fillStyle = "#F97316";
  roundRectPath(ctx, 356, 104, 42, 18, 6);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 10px system-ui, sans-serif";
  ctx.fillText("PRO", 366, 117);

  // Summary Card
  ctx.fillStyle = "#FFFFFF";
  roundRectPath(ctx, 18, 164, W - 36, 198, 16);
  ctx.fill();
  ctx.strokeStyle = "#E5E7EB";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Thumbnail box
  ctx.fillStyle = "#F3F4F6";
  roundRectPath(ctx, 32, 180, 108, 92, 10);
  ctx.fill();
  ctx.fillStyle = isChoco ? "#582C1D" : "#EFEAD4";
  ctx.fillRect(42, 198, 88, 56);
  ctx.fillStyle = isChoco ? "#DC2626" : "#3A7D3B";
  ctx.fillRect(42, 198, 88, 13);

  // Dots below thumbnail
  for (let d = 0; d < 4; d++) {
    ctx.fillStyle = d === 0 ? "#6B7280" : "#D1D5DB";
    ctx.beginPath();
    ctx.arc(70 + d * 11, 286, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#111827";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillText(
    isChoco ? "ChocoCream Delight" : "Ragi Oat Crunch",
    154,
    198
  );
  ctx.fillText(isChoco ? "Cream Biscuits, 120g" : "Biscuits, 150g", 154, 220);

  ctx.fillStyle = "#9CA3AF";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillText(isChoco ? "CHOCOCREAM" : "RAGI OAT", 154, 240);

  // स्वदेशी & weight pills
  ctx.fillStyle = "#FEF3C7";
  roundRectPath(ctx, 154, 250, 82, 22, 11);
  ctx.fill();
  ctx.fillStyle = "#B45309";
  ctx.font = "700 12px system-ui, sans-serif";
  ctx.fillText("🇮🇳 स्वदेशी", 164, 265);

  ctx.fillStyle = "#F3F4F6";
  roundRectPath(ctx, 244, 250, 56, 22, 6);
  ctx.fill();
  ctx.fillStyle = "#4B5563";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillText(isChoco ? "120 g" : "150 g", 254, 265);

  // Veg icon + Score
  drawVegIcon(ctx, 154, 304);
  ctx.fillStyle = isChoco ? "#DC2626" : "#84CC16";
  ctx.beginPath();
  ctx.arc(194, 312, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#111827";
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.fillText(isChoco ? "12/100" : "68/100", 208, 318);
  ctx.fillStyle = "#6B7280";
  ctx.font = "500 13px system-ui, sans-serif";
  ctx.fillText(isChoco ? "Poor" : "Good", 208, 336);

  drawGradeRibbon(
    ctx,
    318,
    274,
    66,
    78,
    isChoco ? "E" : "B",
    isChoco ? "#DC2626" : "#84CC16"
  );

  if (isChoco) {
    // Warning Labels Card
    ctx.fillStyle = "#FEF2F2";
    roundRectPath(ctx, 18, 378, W - 36, 198, 16);
    ctx.fill();
    ctx.strokeStyle = "#FECACA";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#111827";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("Front-of-Pack Warning Labels", 34, 410);

    const warnings = ["HIGH IN\nCALORIES", "HIGH IN\nSAT. FAT", "HIGH IN\nSUGAR"];
    warnings.forEach((txt, i) => {
      const cx = 84 + i * 126;
      const cy = 496;
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const angle = (k * Math.PI) / 4 + Math.PI / 8;
        const px = cx + 48 * Math.cos(angle);
        const py = cy + 48 * Math.sin(angle);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      const lines = txt.split("\n");
      ctx.fillText(lines[0], cx, cy - 3);
      ctx.fillText(lines[1], cx, cy + 14);
      ctx.textAlign = "left";
    });

    // Negatives Card
    ctx.fillStyle = "#F1F5F9";
    roundRectPath(ctx, 18, 594, W - 36, 46, 12);
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("Negatives", 34, 623);
    ctx.fillStyle = "#6B7280";
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText("Per 100g", 322, 623);

    ctx.fillStyle = "#FEE2E2";
    roundRectPath(ctx, 32, 658, 34, 34, 8);
    ctx.fill();
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.arc(49, 675, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#111827";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("Sugar", 82, 672);
    ctx.fillStyle = "#6B7280";
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText("Added sugar", 82, 694);
    ctx.fillStyle = "#DC2626";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("32 g", 348, 682);

    // Bottom buttons
    ctx.fillStyle = "#FFFFFF";
    roundRectPath(ctx, 18, 764, 174, 52, 12);
    ctx.fill();
    ctx.strokeStyle = "#16A34A";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#16A34A";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText("Report a Problem", 40, 796);

    ctx.fillStyle = "#DC2626";
    roundRectPath(ctx, 204, 764, 198, 52, 12);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 16px system-ui, sans-serif";
    ctx.fillText("Better Alternatives", 232, 796);
  } else {
    // Positives Card for Ragi Oat
    ctx.fillStyle = "#F1F5F9";
    roundRectPath(ctx, 18, 378, W - 36, 46, 12);
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("Positives", 34, 407);
    ctx.fillStyle = "#6B7280";
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText("Per 100g", 322, 407);

    const positives = [
      ["Fibre", "Good source", "7.5 g", "#16A34A", "#DCFCE7"],
      ["Protein", "Moderate", "8 g", "#16A34A", "#DCFCE7"],
      ["No added colour", "Clean label", "✓", "#16A34A", "#DCFCE7"],
      ["Sugar", "Moderate", "12 g", "#DC2626", "#FEE2E2"],
    ];
    positives.forEach(([title, sub, val, col, bg], idx) => {
      const y = 456 + idx * 66;
      ctx.fillStyle = bg;
      roundRectPath(ctx, 32, y - 16, 34, 34, 8);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(49, y + 1, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111827";
      ctx.font = "700 17px system-ui, sans-serif";
      ctx.fillText(title, 82, y);
      ctx.fillStyle = "#6B7280";
      ctx.font = "500 14px system-ui, sans-serif";
      ctx.fillText(sub, 82, y + 20);
      ctx.fillStyle = col;
      ctx.font = "700 17px system-ui, sans-serif";
      ctx.fillText(val, 346, y + 6);
    });

    // Bottom buttons
    ctx.fillStyle = "#FFFFFF";
    roundRectPath(ctx, 18, 764, 174, 52, 12);
    ctx.fill();
    ctx.strokeStyle = "#16A34A";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#16A34A";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText("Report a Problem", 40, 796);

    ctx.fillStyle = "#16A34A";
    roundRectPath(ctx, 204, 764, 198, 52, 12);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("Buy Now", 268, 796);
  }
}

