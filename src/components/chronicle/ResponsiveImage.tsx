import { useState, type ImgHTMLAttributes, type ReactNode } from "react";
import imageManifest from "@/generated/image-manifest.json";
type Variant = { src: string; width: number; height: number };
const images: Record<string, Variant[]> = imageManifest;
export default function ResponsiveImage({
  src = "",
  sizes = "100vw",
  fallback = null,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { fallback?: ReactNode }) {
  const [failedSource, setFailedSource] = useState<string>();
  if (!src || failedSource === src) return <>{fallback}</>;
  const variants = images[src];
  const largest = variants?.[variants.length - 1];
  return (
    <img
      decoding="async"
      loading="lazy"
      {...props}
      src={largest?.src || src}
      srcSet={variants?.map((v) => `${v.src} ${v.width}w`).join(", ")}
      sizes={variants ? sizes : undefined}
      width={largest?.width || props.width}
      height={largest?.height || props.height}
      onError={() => setFailedSource(src)}
    />
  );
}
