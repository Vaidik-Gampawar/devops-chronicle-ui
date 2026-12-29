/** The approved artwork is shared by every public and admin brand placement. */
export default function BrandLogo({
  iconOnly = false,
  responsive = false,
  priority = false,
}: {
  iconOnly?: boolean;
  responsive?: boolean;
  priority?: boolean;
}) {
  return (
    <picture
      className={`brand-logo${iconOnly ? " brand-logo--icon" : ""}${responsive ? " brand-logo--responsive" : ""}`}
    >
      {responsive && (
        <source
          media="(max-width: 380px)"
          srcSet="/branding/commityard-icon.svg"
        />
      )}
      <img
        src={`/branding/commityard-${iconOnly ? "icon" : "logo"}.svg`}
        alt={
          iconOnly ? "CommitYard" : "CommitYard — Where ideas become builds."
        }
        width={iconOnly ? 56 : 960}
        height={iconOnly ? 56 : 224}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}
