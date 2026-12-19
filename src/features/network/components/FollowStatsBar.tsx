import { useState } from "react";
import { Link } from "react-router";
import { formatCount } from "../../../shared/lib/format";
import { useInfiniteScroll } from "../../../shared/lib/useInfiniteScroll";
import { Avatar } from "../../../shared/ui/Avatar";
import { Modal } from "../../../shared/ui/Modal";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { useFollowStats, useUserList, type UserListKind } from "../api";

const titles: Record<UserListKind, string> = { followers: "Seguidores", following: "Seguindo" };

/** "N seguidores · M seguindo"; each number opens the list of people. */
export function FollowStatsBar({ userId }: { userId: string }) {
  const stats = useFollowStats(userId);
  const [open, setOpen] = useState<UserListKind | null>(null);
  if (!stats.data) {
    return null;
  }
  return (
    <div className="flex gap-4 text-sm">
      <button type="button" onClick={() => setOpen("followers")} className="hover:underline">
        <strong className="tabular-nums">{formatCount(stats.data.followers)}</strong> seguidores
      </button>
      <button type="button" onClick={() => setOpen("following")} className="hover:underline">
        <strong className="tabular-nums">{formatCount(stats.data.following)}</strong> seguindo
      </button>
      <Modal open={open !== null} title={open ? titles[open] : ""} onClose={() => setOpen(null)}>
        {open && <UserList userId={userId} kind={open} onNavigate={() => setOpen(null)} />}
      </Modal>
    </div>
  );
}

function UserList({ userId, kind, onNavigate }: { userId: string; kind: UserListKind; onNavigate: () => void }) {
  const list = useUserList(userId, kind, true);
  const people = list.data?.pages.flatMap((page) => page.items) ?? [];
  const sentinel = useInfiniteScroll({
    hasMore: list.hasNextPage, loading: list.isFetchingNextPage, onLoadMore: () => void list.fetchNextPage(), rootMargin: "200px",
  });
  return (
    <div className="max-h-[60vh] overflow-y-auto">
      <StatusMessage loading={list.isPending} error={list.error} empty={list.isSuccess && people.length === 0}
        emptyText={kind === "followers" ? "Ninguém segue este perfil ainda." : "Este perfil ainda não segue ninguém."} />
      <ul className="flex flex-col">
        {people.map((person) => (
          <li key={person.id}>
            <Link to={`/profile/${person.username}`} onClick={onNavigate} className="flex items-center gap-3 rounded-lg p-2 hover:bg-gray-50">
              <Avatar name={person.name} url={person.avatarUrl} />
              <span className="leading-tight"><span className="block font-medium">{person.name}</span>
                <span className="text-sm text-gray-500">@{person.username}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={sentinel} />
      {list.hasNextPage && (
        <button type="button" onClick={() => void list.fetchNextPage()} className="mt-2 text-sm font-medium text-brand-700">
          {list.isFetchingNextPage ? "Carregando..." : "Carregar mais"}
        </button>
      )}
    </div>
  );
}
