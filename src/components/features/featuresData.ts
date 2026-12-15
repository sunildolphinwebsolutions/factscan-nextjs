export interface FeatureStep {
  id: string;
  number: string;
  pill: string;
  title: string;
  description: string;
  bullets: [string, string];
}

export const FEATURE_STEPS: FeatureStep[] = [
  {
    id: "score-grade",
    number: "01",
    pill: "0 to 100 Health Score",
    title: "Product Score & Grade",
    description:
      "An easy to understand health score and grade based on nutrition, ingredients and processing.",
    bullets: ["Grades from A to E at a glance", "Labels from Excellent to Poor"],
  },
  {
    id: "ingredient-insights",
    number: "02",
    pill: "Know What's Inside",
    title: "Ingredient Insights",
    description:
      "Every ingredient explained, with allergen information, additive details, and risk levels.",
    bullets: ["INS codes decoded, like INS 102", "Allergens called out clearly"],
  },
  {
    id: "nutrition-info",
    number: "03",
    pill: "Nutrition Made Simple",
    title: "Nutrition Information",
    description:
      "Positive nutrition and the negatives to watch, highlighted per 100 g.",
    bullets: ["Negatives and positives side by side", "Colour-coded levels"],
  },
  {
    id: "better-alternatives",
    number: "04",
    pill: "Healthier Swaps",
    title: "Better Alternatives",
    description:
      "If a product gets a Grade C, D, or E, FactsScan recommends healthier alternatives.",
    bullets: ["Swaps from the same category", "Compare scores instantly"],
  },
  {
    id: "warning-labels",
    number: "05",
    pill: "FOPL",
    title: "Front-of-Pack Warning Labels",
    description:
      "Clear warnings for calories, sugar, saturated fat, salt, and highly sweetened beverages.",
    bullets: ["Red warning badges you can't miss", "Shown right on the product page"],
  },
];

function roundRect(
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

function drawPhoneChrome(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#00A859";
  ctx.fillRect(0, 0, W, 146);

  // Dynamic Island & status bar
  ctx.fillStyle = "#09090B";
  roundRect(ctx, W / 2 - 46, 14, 92, 24, 12);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 17px system-ui, sans-serif";
  ctx.fillText("9:41", 30, 32);

  for (let i = 0; i < 4; i++) {
    ctx.fillRect(W - 92 + i * 5, 29 - i * 2.5, 3.2, 4 + i * 2.5);
  }
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 1.6;
  roundRect(ctx, W - 56, 20, 24, 12, 3);
  ctx.stroke();
  ctx.fillRect(W - 54, 22, 18, 8);

  // Back, star, share
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(44, 78, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#00A859";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(48, 70);
  ctx.lineTo(39, 78);
  ctx.lineTo(48, 86);
  ctx.stroke();

  // Tabs
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, 22, 108, 180, 40, 10);
  ctx.fill();
  ctx.fillStyle = "#00A859";
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText("Basic Info", 72, 134);

  ctx.fillStyle = "#F0FDF4";
  roundRect(ctx, 214, 114, 184, 34, 10);
  ctx.fill();
  ctx.fillStyle = "#00A859";
  ctx.fillText("For You", 276, 136);
}

export function drawFeaturePhoneScreen(
  ctx: CanvasRenderingContext2D,
  stepIndex: number
) {
  const W = 420;
  const H = 860;
  ctx.clearRect(0, 0, W, H);
  drawPhoneChrome(ctx, W, H);

  if (stepIndex === 0) {
    // 01: Product Score & Grade (Ragi Oat 68/100 Grade B)
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, 18, 164, W - 36, 204, 16);
    ctx.fill();
    ctx.strokeStyle = "#E5E7EB";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#EFEAD4";
    ctx.fillRect(36, 192, 98, 64);
    ctx.fillStyle = "#3A7D3B";
    ctx.fillRect(36, 192, 98, 14);

    ctx.fillStyle = "#111827";
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText("Ragi Oat Crunch", 152, 200);
    ctx.fillText("Biscuits, 150g", 152, 222);

    ctx.fillStyle = "#84CC16";
    ctx.beginPath();
    ctx.arc(178, 304, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.font = "800 24px system-ui, sans-serif";
    ctx.fillText("68/100", 194, 310);
    ctx.fillStyle = "#6B7280";
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText("Good", 194, 330);

    // Grade B ribbon
    ctx.fillStyle = "#84CC16";
    roundRect(ctx, 322, 274, 60, 74, 8);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.fillText("GRADE", 331, 294);
    ctx.font = "800 34px system-ui, sans-serif";
    ctx.fillText("B", 341, 334);

    // Score breakdown
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, 18, 386, W - 36, 350, 16);
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText("Score Breakdown", 36, 422);

    const bars = [
      ["Nutrition", 0.72, "#22C55E"],
      ["Ingredients", 0.68, "#84CC16"],
      ["Processing", 0.62, "#EAB308"],
    ] as const;
    bars.forEach(([lbl, pct, col], i) => {
      const y = 472 + i * 78;
      ctx.fillStyle = "#374151";
      ctx.font = "600 16px system-ui, sans-serif";
      ctx.fillText(lbl, 36, y);
      ctx.fillStyle = "#E5E7EB";
      roundRect(ctx, 36, y + 16, W - 72, 16, 8);
      ctx.fill();
      ctx.fillStyle = col;
      roundRect(ctx, 36, y + 16, (W - 72) * pct, 16, 8);
      ctx.fill();
    });
  } else if (stepIndex === 1) {
    // 02: Ingredient Insights
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, 18, 164, W - 36, 560, 16);
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillText("Ingredient Insights", 36, 202);

    const items = [
      ["Refined wheat flour", "Moderate", "#F59E0B"],
      ["Sugar", "High", "#EF4444"],
      ["Palm oil", "High", "#EF4444"],
      ["Cocoa solids (4%)", "Low", "#22C55E"],
      ["INS 503(ii) Raising agent", "Low", "#22C55E"],
      ["INS 322 Emulsifier", "Low", "#22C55E"],
      ["INS 150d Caramel colour", "Moderate", "#F59E0B"],
    ] as const;

    items.forEach(([name, level, col], idx) => {
      const y = 248 + idx * 62;
      ctx.fillStyle = "#1F2937";
      ctx.font = "500 15px system-ui, sans-serif";
      ctx.fillText(name, 36, y);

      ctx.fillStyle = col;
      roundRect(ctx, 294, y - 16, 86, 24, 12);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(level, 337, y);
      ctx.textAlign = "left";

      ctx.fillStyle = "#F1F5F9";
      ctx.fillRect(36, y + 18, W - 72, 1.5);
    });

    ctx.fillStyle = "#FFF7ED";
    roundRect(ctx, 34, 668, W - 68, 44, 10);
    ctx.fill();
    ctx.fillStyle = "#C2410C";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText("Allergens: Contains wheat, milk and soy", 52, 696);
  } else if (stepIndex === 2) {
    // 03: Nutrition Information (Negatives vs Positives)
    ctx.fillStyle = "#DC2626";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("Negatives", 48, 198);
    ctx.fillStyle = "#16A34A";
    ctx.fillText("Positives", 252, 198);

    const negs = [
      ["Energy", "496 kcal", "High"],
      ["Sugar", "32 g", "High"],
      ["Sat. fat", "11 g", "High"],
      ["Sodium", "310 mg", "Moderate"],
    ];
    const poss = [
      ["Protein", "5 g", "Low"],
      ["Fibre", "1.2 g", "Low"],
    ];

    negs.forEach(([lbl, val, lvl], i) => {
      const y = 230 + i * 116;
      ctx.fillStyle = "#FEE2E2";
      roundRect(ctx, 24, y, 174, 96, 12);
      ctx.fill();
      ctx.fillStyle = "#6B7280";
      ctx.font = "600 14px system-ui, sans-serif";
      ctx.fillText(lbl, 42, y + 28);
      ctx.fillStyle = "#111827";
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.fillText(val, 42, y + 60);
      ctx.fillStyle = "#DC2626";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText(lvl, 42, y + 82);
    });

    poss.forEach(([lbl, val, lvl], i) => {
      const y = 230 + i * 116;
      ctx.fillStyle = "#DCFCE7";
      roundRect(ctx, 222, y, 174, 96, 12);
      ctx.fill();
      ctx.fillStyle = "#6B7280";
      ctx.font = "600 14px system-ui, sans-serif";
      ctx.fillText(lbl, 240, y + 28);
      ctx.fillStyle = "#111827";
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.fillText(val, 240, y + 60);
      ctx.fillStyle = "#16A34A";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText(lvl, 240, y + 82);
    });
  } else if (stepIndex === 3) {
    // 04: Better Alternatives
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, 18, 164, W - 36, 180, 16);
    ctx.fill();
    ctx.fillStyle = "#582C1D";
    ctx.fillRect(36, 188, 92, 58);
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(36, 188, 92, 13);
    ctx.fillStyle = "#111827";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("ChocoCream Delight", 146, 202);
    ctx.fillText("12/100 Poor", 146, 286);
    ctx.fillStyle = "#DC2626";
    roundRect(ctx, 326, 250, 56, 68, 8);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 32px system-ui, sans-serif";
    ctx.fillText("E", 343, 298);

    ctx.fillStyle = "#FFF7ED";
    roundRect(ctx, 18, 362, W - 36, 380, 16);
    ctx.fill();
    ctx.fillStyle = "#C2410C";
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText("Better Alternatives", 36, 398);

    const alts = [
      ["Ragi Oat Crunch", "68/100 Good", "B", "#84CC16"],
      ["Jowar Cookies", "72/100 Good", "B", "#84CC16"],
      ["Oats Digestive", "65/100 Good", "B", "#84CC16"],
    ] as const;

    alts.forEach(([name, score, grade, col], idx) => {
      const y = 426 + idx * 96;
      ctx.fillStyle = "#FFFFFF";
      roundRect(ctx, 34, y, W - 68, 80, 12);
      ctx.fill();
      ctx.fillStyle = "#EFEAD4";
      ctx.fillRect(48, y + 16, 64, 48);
      ctx.fillStyle = "#111827";
      ctx.font = "700 16px system-ui, sans-serif";
      ctx.fillText(name, 128, y + 34);
      ctx.fillStyle = "#16A34A";
      ctx.font = "600 14px system-ui, sans-serif";
      ctx.fillText(score, 128, y + 58);

      ctx.fillStyle = col;
      roundRect(ctx, 324, y + 18, 44, 44, 8);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.fillText(grade, 339, y + 48);
    });
  } else {
    // 05: Front-of-Pack Warning Labels
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, 18, 164, W - 36, 180, 16);
    ctx.fill();
    ctx.fillStyle = "#582C1D";
    ctx.fillRect(36, 188, 92, 58);
    ctx.fillStyle = "#111827";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("ChocoCream Delight", 146, 202);
    ctx.fillText("12/100 Poor", 146, 286);
    ctx.fillStyle = "#DC2626";
    roundRect(ctx, 326, 250, 56, 68, 8);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 32px system-ui, sans-serif";
    ctx.fillText("E", 343, 298);

    ctx.fillStyle = "#FEF2F2";
    roundRect(ctx, 18, 362, W - 36, 210, 16);
    ctx.fill();
    ctx.strokeStyle = "#FECACA";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#111827";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText("Front-of-Pack Warning Labels", 36, 398);

    ["HIGH IN\nCALORIES", "HIGH IN\nSAT. FAT", "HIGH IN\nSUGAR"].forEach(
      (txt, i) => {
        const cx = 86 + i * 124;
        const cy = 486;
        ctx.fillStyle = "#DC2626";
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4 + Math.PI / 8;
          const px = cx + 46 * Math.cos(ang);
          const py = cy + 46 * Math.sin(ang);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        const [a, b] = txt.split("\n");
        ctx.fillText(a, cx, cy - 3);
        ctx.fillText(b, cx, cy + 14);
        ctx.textAlign = "left";
      }
    );
  }
}

