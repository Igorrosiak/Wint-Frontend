import { Link } from "react-router";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Avatar } from "../../shared/ui/Avatar";
import { Sheet } from "../../shared/ui/Page";
import { SettingsFrame } from "../../shared/ui/SettingsFrame";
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
    <SettingsFrame>
      <Sheet label="Pessoas bloqueadas">
        <h2 className="text-[1.375rem] font-extrabold tracking-tight">Pessoas bloqueadas</h2>
        <p className="mt-1 text-gray-600">Vocês não veem os posts um do outro nem podem interagir. Ninguém é avisado.</p>
        <div className="mt-5">
          <StatusMessage loading={blocked.isPending} error={blocked.error}
            empty={blocked.isSuccess && users.length === 0} emptyText="Você não bloqueou ninguém." />
        </div>
        <ul className="flex flex-col">
          {users.map((user) => (
            <li key={user.id} className="flex items-center gap-3 border-t border-gray-200 py-3 first:border-t-0">
              <Avatar name={user.name} url={user.avatarUrl} />
              <Link to={`/profile/${user.username}`} className="min-w-0 flex-1 truncate font-semibold hover:underline">{user.name}</Link>
              <BlockButton userId={user.id} name={user.name} />
            </li>
          ))}
        </ul>
        <LoadMoreButton query={blocked} />
      </Sheet>
    </SettingsFrame>
  );
}
