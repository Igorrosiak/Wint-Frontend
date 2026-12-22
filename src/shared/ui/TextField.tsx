import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

type Common = { label: string; error?: string | undefined };
type InputProps = Common & InputHTMLAttributes<HTMLInputElement> & { multiline?: false };
type AreaProps = Common & TextareaHTMLAttributes<HTMLTextAreaElement> & { multiline: true };

export const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 text-base text-gray-900 outline-none placeholder:text-gray-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30";

export function TextField(props: InputProps | AreaProps) {
  const { label, error, multiline, ...rest } = props;
  const id = useId();
  const errorId = `${id}-error`;
  const a11y = { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? errorId : undefined };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {multiline ? (
        <textarea rows={5} className={`${fieldClass} py-3`} {...a11y} {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input className={`${fieldClass} h-12`} {...a11y} {...(rest as InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
