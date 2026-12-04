type BrandLogoProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
  priority?: boolean;
};

/**
 * Single lockup asset: chrome eye + «ТВОЙ ВЗГЛЯД».
 * !h-* beats global `img { height: auto }`.
 */
const sizes = {
  sm: "!h-9 !w-auto max-w-[min(58vw,13rem)]",
  md: "!h-11 !w-auto max-w-[min(52vw,17rem)] sm:!h-12 md:!h-[3.35rem]",
  lg: "!h-14 !w-auto max-w-[19rem]",
} as const;

export function BrandLogo({ size = "md", className = "", priority = false }: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/brand/logo-lockup.png?v=3"
      alt="Твой взгляд"
      width={1200}
      height={431}
      decoding="async"
      {...(priority ? { fetchPriority: "high" as const } : {})}
      className={`shrink-0 object-contain object-left ${sizes[size]} ${className}`.trim()}
    />
  );
}
