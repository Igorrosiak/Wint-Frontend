import type { ButtonHTMLAttributes } from "react";
import { buttonClass, type Variant } from "./styles";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean };

/** While `loading` the button is always disabled, whatever `disabled` says, so nothing is sent twice. */
export function Button({ variant = "primary", loading = false, disabled, className = "", children, ...props }: ButtonProps) {
  return (
    <button type="button" className={buttonClass(variant, className)} {...props} disabled={loading || disabled}>
      {loading ? "Aguarde..." : children}
    </button>
  );
}
