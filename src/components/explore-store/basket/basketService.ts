import { getProductById } from "../storeService";
import { StoreProduct } from "../types";
import { BasketItem, FamilyMember } from "./basketTypes";

export function checkItemForMember(
  product: StoreProduct,
  member: FamilyMember
): { isFlagged: boolean; label: string } {
  switch (member.profile) {
    case "diabetes":
      if (product.nutritionPer100g.sugarG > 10) {
        return { isFlagged: true, label: `High sugar for ${member.name}` };
      }
      break;
    case "bp":
      if (product.nutritionPer100g.sodiumMg > 350) {
        return { isFlagged: true, label: `High sodium for ${member.name}` };
      }
      break;
    case "kid":
      if (product.score < 40) {
        return { isFlagged: true, label: `Limit for ${member.name}` };
      }
      break;
    case "weight":
      if (product.nutritionPer100g.satFatG > 8) {
        return { isFlagged: true, label: `High sat. fat for ${member.name}` };
      }
      break;
    default:
      if (product.score < 30 && product.warnings.length > 0) {
        return { isFlagged: false, label: `OK for ${member.name}` };
      }
  }

  return { isFlagged: false, label: `OK for ${member.name}` };
}

export function getSuggestedSwap(
  product: StoreProduct,
  preferBestValue: boolean
): StoreProduct | undefined {
  if (product.score >= 80) return undefined;
  const direct = getProductById(product.betterAlternativeId);
  if (direct && direct.score > product.score) {
    if (preferBestValue && direct.price > 150) {
      const budgetPick = getProductById("ragi-oat-crunch");
      if (budgetPick && budgetPick.score > product.score) return budgetPick;
    }
    return direct;
  }
  return undefined;
}

export function calculateBasketMetrics(
  items: BasketItem[],
  member: FamilyMember,
  preferBestValue: boolean
) {
  let totalItems = 0;
  let totalPrice = 0;
  let weightedScore = 0;
  let projectedWeightedScore = 0;
  let swapCount = 0;
  let flaggedCount = 0;

  for (const item of items) {
    totalItems += item.quantity;
    totalPrice += item.product.price * item.quantity;
    weightedScore += item.product.score * item.quantity;

    if (checkItemForMember(item.product, member).isFlagged) {
      flaggedCount += 1;
    }

    const swap = getSuggestedSwap(item.product, preferBestValue);
    if (swap) {
      swapCount += 1;
      projectedWeightedScore += swap.score * item.quantity;
    } else {
      projectedWeightedScore += item.product.score * item.quantity;
    }
  }

  const currentScore =
    totalItems > 0 ? Math.round(weightedScore / totalItems) : 0;
  const projectedScore =
    totalItems > 0 ? Math.round(projectedWeightedScore / totalItems) : 0;

  return {
    totalItems,
    totalPrice,
    currentScore,
    projectedScore,
    swapCount,
    flaggedCount,
  };
}

export function buildWhatsAppShareUrl(
  items: BasketItem[],
  basketScore: number,
  totalPrice: number
): string {
  const lines = items.map(
    (i) => `• ${i.product.name} (x${i.quantity}) — ${i.product.score}/100`
  );
  const text = `My FactsScan Weekly Basket (Score: ${basketScore}/100, Est. ₹${totalPrice}):\n${lines.join("\n")}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

