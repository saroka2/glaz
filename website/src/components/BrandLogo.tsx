type BrandLogoProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
  priority?: boolean;
};

/**
 * !h-* beats global `img { height: auto }`.
 * Header sizes leave ~14px total gap so the lockup never touches the bar edges.
 */
const sizes = {
  sm: "!h-9 w-auto max-w-[12.5rem]",
  md: "!h-[calc(var(--header-h)-22px)] w-auto max-w-[min(68vw,16.5rem)]",
  lg: "!h-12 w-auto max-w-[18rem]",
} as const;

/** Full lockup — eye + «Точка взгляда». */
export function BrandLogo({ size = "md", className = "", priority = false }: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/brand/logo-lockup.png"
      alt="Точка взгляда"
      width={1024}
      height={338}
      decoding="async"
      {...(priority ? { fetchPriority: "high" as const } : {})}
      className={`shrink-0 object-contain ${sizes[size]} ${className}`.trim()}
    />
  );
}
