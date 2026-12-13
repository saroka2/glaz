type Props = {
  title: string;
  description?: string;
  className?: string;
  titleClassName?: string;
  /** pacifico (default) | lobster | marck — client brand scripts */
  face?: "pacifico" | "lobster" | "marck";
};

/**
 * Section title — brand scripts only, no ALL-CAPS eyebrow chrome.
 * Optical mark opens the section (iris/aperture vernacular).
 */
export function SectionHeading({
  title,
  description,
  className = "",
  titleClassName = "",
  face = "pacifico",
}: Props) {
  const faceClass =
    face === "lobster"
      ? "display-lobster"
      : face === "marck"
        ? "display-marck"
        : "display";

  return (
    <div className={className}>
      <div className="mb-5 flex items-center gap-3" aria-hidden="true">
        <span className="optical-mark" />
      </div>
      <h2
        className={`${faceClass} text-balance text-[clamp(1.7rem,7.2vw,2.35rem)] md:text-[clamp(2.15rem,4.5vw,3.6rem)] text-pearl ${titleClassName}`}
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-3 max-w-md text-mist leading-relaxed text-pretty text-[0.9rem] md:mt-4 md:text-[0.95rem]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
