/** On the author's own post or comment while reports keep it hidden from everyone else. */
export function UnderReviewNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 ${className}`}>
      Em análise pela moderação. Por enquanto, só você vê.
    </p>
  );
}
