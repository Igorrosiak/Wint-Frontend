import { safeImageSrc } from "../lib/safeUrl";

type AvatarProps = { name: string; url: string | null; size?: "sm" | "md" | "lg" | "xl"; className?: string };

const sizes = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
  xl: "size-32 text-4xl",
};

const palette = ["bg-brand-700", "bg-brand-500", "bg-teal-600", "bg-rose-600", "bg-amber-600", "bg-sky-700"];

function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? "?";
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** Same person, same color: derived from the name, stable across renders and sessions. */
function colorFor(name: string): string {
  let hash = 0;
  for (const char of name) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return palette[hash % palette.length] ?? "bg-brand-700";
}

/** Profile photo, or the person's initials when they have none. Decorative: names are always shown nearby. */
export function Avatar({ name, url, size = "md", className = "" }: AvatarProps) {
  const base = `inline-grid shrink-0 place-items-center overflow-hidden rounded-full ${sizes[size]} ${className}`;
  const src = safeImageSrc(url);
  if (src) {
    return <img src={src} alt="" loading="lazy" className={`${base} object-cover`} />;
  }
  return (
    <span aria-hidden="true" className={`${base} font-semibold text-white ${colorFor(name)}`}>
      {initials(name)}
    </span>
  );
}
