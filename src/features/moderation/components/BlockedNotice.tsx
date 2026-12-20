import { useBlockStatus } from "../api";

/** On the profile of someone you blocked: why their posts do not show. */
export function BlockedNotice({ userId, username }: { userId: string; username: string }) {
  const { data: blocked } = useBlockStatus(userId, true);
  if (!blocked) return null;
  return (
    <p role="status" className="mx-auto mt-6 w-[90%] max-w-6xl rounded-xl bg-gray-100 p-4 text-gray-700">
      Você bloqueou @{username}. Os posts e comentários dessa pessoa não aparecem para você.
    </p>
  );
}
