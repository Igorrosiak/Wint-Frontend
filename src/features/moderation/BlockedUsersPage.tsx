import { Link } from "react-router";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Avatar } from "../../shared/ui/Avatar";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useBlockedUsers } from "./api";
import { BlockButton } from "./components/BlockButton";
import { itemsOf } from "../../shared/api/paging";
import { LoadMoreButton } from "../../shared/ui/LoadMoreButton";

export function BlockedUsersPage() {
  usePageTitle("Pessoas bloqueadas");
  const blocked = useBlockedUsers();
  const users = itemsOf(blocked.data);

  return (
    <main className="mx-auto w-[94%] max-w-2xl py-8">
      <h1 className="text-2xl font-bold">Pessoas bloqueadas</h1>
      <p className="mt-1 text-gray-600">Vocês não veem os posts um do outro nem podem interagir. Ninguém é avisado.</p>
      <div className="mt-6">
        <StatusMessage loading={blocked.isPending} error={blocked.error}
          empty={blocked.isSuccess && users.length === 0} emptyText="Você não bloqueou ninguém." />
      </div>
      <ul className="flex flex-col gap-3">
        {users.map((user) => (
          <li key={user.id} className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
            <Avatar name={user.name} url={user.avatarUrl} />
            <Link to={`/profile/${user.username}`} className="flex-1 font-medium hover:underline">{user.name}</Link>
            <BlockButton userId={user.id} name={user.name} />
          </li>
        ))}
      </ul>
      <LoadMoreButton query={blocked} />
    </main>
  );
}
