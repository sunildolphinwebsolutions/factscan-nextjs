"use client";

import { Canvas, type CanvasProps } from "@react-three/fiber";
import { catchError } from "next/error";
import type { ReactNode } from "react";

interface SafeCanvasProps extends Omit<CanvasProps, "fallback"> {
  /** Shown in place of the 3D scene when it cannot run. */
  fallback: ReactNode;
}

const SceneBoundary = catchError(function SceneFallback({
  fallback,
}: {
  fallback: ReactNode;
}) {
  return fallback;
});

/**
 * `<Canvas>` that shows `fallback` when the 3D scene fails, e.g. because the
 * browser has no WebGL. A plain `<Canvas>` would take the whole page down.
 */
export default function SafeCanvas({
  fallback,
  children,
  ...canvasProps
}: SafeCanvasProps) {
  return (
    <SceneBoundary fallback={fallback}>
      <Canvas {...canvasProps}>{children}</Canvas>
    </SceneBoundary>
  );
}
