import { useTheme } from "next-themes";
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
  const { resolvedTheme } = useTheme();
  const light = resolvedTheme
    ? resolvedTheme === "light"
    : typeof document !== "undefined" &&
      document.documentElement.classList.contains("light");
  const suffix = light ? "-light" : "";
  return (
    <picture
      className={`brand-logo${iconOnly ? " brand-logo--icon" : ""}${responsive ? " brand-logo--responsive" : ""}`}
    >
      {responsive && (
        <source
          media="(max-width: 380px)"
          srcSet={`/branding/commityard-icon${suffix}.svg?v=transparent-v1`}
        />
      )}
      <img
        src={`/branding/commityard-${iconOnly ? "icon" : "logo"}${suffix}.svg?v=transparent-v1`}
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
