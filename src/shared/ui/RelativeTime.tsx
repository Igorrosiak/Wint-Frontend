import { formatDateTime, formatRelative } from "../lib/format";

/** "há 3 h", with the full date and time on hover. */
export function RelativeTime({ value, className }: { value: string; className?: string }) {
  return <time dateTime={value} title={formatDateTime(value)} className={className}>{formatRelative(value)}</time>;
}
