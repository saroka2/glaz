type Props = {
  title: string;
  description?: string;
  className?: string;
  titleClassName?: string;
};

/**
 * Editorial section title — no tracked ALL-CAPS eyebrow chrome.
 * Optical hairline marks the section start (iris/aperture vernacular).
 */
export function SectionHeading({
  title,
  description,
  className = "",
  titleClassName = "",
}: Props) {
  return (
    <div className={className}>
      <div className="mb-5 flex items-center gap-3" aria-hidden="true">
        <span className="optical-mark" />
      </div>
      <h2
        className={`display text-balance text-[clamp(2rem,4vw,3.4rem)] text-pearl ${titleClassName}`}
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-5 max-w-xl text-mist leading-relaxed text-pretty">{description}</p>
      ) : null}
    </div>
  );
}
