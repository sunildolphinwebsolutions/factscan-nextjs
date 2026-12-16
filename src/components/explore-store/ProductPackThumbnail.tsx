import { StoreProduct } from "./types";

interface ProductPackThumbnailProps {
  product: StoreProduct;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZE_CLASSES: Record<NonNullable<ProductPackThumbnailProps["size"]>, string> = {
  sm: "h-14 w-14 rounded-xl text-[9px]",
  md: "h-16 w-16 rounded-xl text-[10px]",
  lg: "h-24 w-24 rounded-2xl text-[11px]",
  xl: "h-56 w-44 rounded-3xl p-4 text-[15px]",
};

export default function ProductPackThumbnail({
  product,
  size = "sm",
}: ProductPackThumbnailProps) {
  return (
    <div
      className={`relative flex shrink-0 flex-col items-center justify-center overflow-hidden p-1.5 text-center shadow-sm ring-1 ring-black/5 ${SIZE_CLASSES[size]}`}
      style={{
        backgroundColor: product.packBg,
        color: product.packTextColor,
      }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-x-0 top-0 h-1.5 opacity-85"
        style={{ backgroundColor: product.packAccent }}
      />
      <span className="line-clamp-1 text-[0.75em] font-semibold uppercase tracking-wider opacity-85">
        {product.brand}
      </span>
      <span className="mt-0.5 line-clamp-2 font-extrabold leading-tight">
        {product.name.split(" ").slice(0, 2).join(" ")}
      </span>
      <span
        className="mt-1 rounded-full px-1.5 py-0.5 text-[0.7em] font-bold"
        style={{
          backgroundColor: product.packAccent,
          color: product.packBg === "#EAB308" ? "#FFFFFF" : product.packTextColor,
        }}
      >
        {product.weight}
      </span>
    </div>
  );
}

