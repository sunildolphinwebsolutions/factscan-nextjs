import { getProductImage } from "./storeService";
import { StoreProduct } from "./types";

interface ProductPackThumbnailProps {
  product: StoreProduct;
  size?: "sm" | "md" | "lg" | "xl" | "card";
  /** Skip lazy loading. */
  priority?: boolean;
}

const SIZE_CLASSES: Record<
  NonNullable<ProductPackThumbnailProps["size"]>,
  string
> = {
  sm: "h-12 w-12 rounded-xl p-1",
  md: "h-16 w-16 rounded-xl p-1.5",
  lg: "h-[120px] w-[120px] sm:h-[163px] sm:w-[163px]",
  xl: "h-56 w-48 rounded-3xl p-3",
  card: "h-full w-full max-h-[163px] max-w-[163px]",
};

export default function ProductPackThumbnail({
  product,
  size = "sm",
  priority = false,
}: ProductPackThumbnailProps) {
  const imageSrc = getProductImage(product);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center bg-transparent ${SIZE_CLASSES[size]}`}
    >
      <img
        src={imageSrc}
        alt={product.name}
        style={{
          transitionProperty: "transform, scale, rotate",
          transitionDuration: "0.4s",
          transitionTimingFunction: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        }}
        className="h-full w-full object-contain mix-blend-multiply group-hover:-rotate-2 group-hover:scale-[1.07]"
        loading={priority ? "eager" : "lazy"}
      />
    </div>
  );
}
