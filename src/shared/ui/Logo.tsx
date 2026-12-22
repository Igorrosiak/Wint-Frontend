import dark from "../../assets/wint-wordmark.webp";
import light from "../../assets/wint-wordmark-light.webp";

/** The wordmark: `light` is for the dark band. */
export function Logo({ className = "h-10", light: onDark = false }: { className?: string; light?: boolean }) {
  return <img src={onDark ? light : dark} alt="Wint" className={className} />;
}
