import { useBlockStatus } from "../api";

/** On the profile of someone you blocked: why their posts do not show. */
export function BlockedNotice({ userId, username }: { userId: string; username: string }) {
  const { data: blocked } = useBlockStatus(userId, true);
  if (!blocked) return null;
  return (
    <p role="status" className="rounded-[20px] bg-white px-5 py-4 text-gray-700 sm:px-8">
      Você bloqueou @{username}. Os posts e comentários dessa pessoa não aparecem para você.
    </p>
  );
}
