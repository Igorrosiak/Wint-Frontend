import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

type Common = { label: string; error?: string | undefined; tone?: "light" | "dark" };
type InputProps = Common & InputHTMLAttributes<HTMLInputElement> & { multiline?: false };
type AreaProps = Common & TextareaHTMLAttributes<HTMLTextAreaElement> & { multiline: true };

const tones = {
  light: "border border-gray-300 bg-white text-gray-900",
  dark: "border border-transparent bg-ink-700 text-white",
};
const errorTones = { light: "text-red-600", dark: "text-red-400" };

export function TextField(props: InputProps | AreaProps) {
  const { label, error, tone = "light", multiline, ...rest } = props;
  const id = useId();
  const errorId = `${id}-error`;
  const className = `w-full rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500 ${tones[tone]}`;
  const a11y = { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? errorId : undefined };

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {multiline ? (
        <textarea rows={5} className={className} {...a11y} {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input className={className} {...a11y} {...(rest as InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {error && (
        <p id={errorId} role="alert" className={`text-sm ${errorTones[tone]}`}>
          {error}
        </p>
      )}
    </div>
  );
}
