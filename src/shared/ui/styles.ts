/** Class names shared by components and by links that must look like them. */

export type Variant = "primary" | "accent" | "secondary" | "danger" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-brand-900 text-white hover:bg-brand-700",
  accent: "bg-brand-500 text-white hover:bg-brand-600",
  secondary: "border border-gray-300 bg-white text-gray-900 hover:border-brand-300 hover:bg-gray-50",
  danger: "border border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50",
  ghost: "text-brand-700 hover:bg-brand-50",
};

/** Shared with links that look like buttons. */
export const buttonClass = (variant: Variant = "primary", extra = "") =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${extra}`;


/** The same look for links: sections of a page, or pages of an area. */
export const tabLinkClass = (active: boolean, onDark = false) =>
  `flex min-h-11 items-center border-b-[3px] pt-2 pb-1.5 font-semibold ${
    active
      ? onDark ? "border-lilac text-white" : "border-brand-900 text-brand-900"
      : onDark ? "border-transparent text-soft hover:text-white" : "border-transparent text-gray-600 hover:text-gray-900"
  }`;

/** Links of the header, on the dark band. */
export const navItemClass = (active: boolean) =>
  `relative flex min-h-11 items-center gap-2 rounded-full px-2.5 font-semibold transition sm:px-3 ${
    active ? "text-white" : "text-soft hover:text-white"
  }`;

/** The unread count beside a header link. */
export const badgeClass = "min-w-5 rounded-full bg-lilac px-1.5 text-center text-xs leading-5 font-bold text-brand-900 tabular-nums";
