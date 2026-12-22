import type { SuspendedAccount } from "../../shared/api/types";
import { formatDate, formatRelative } from "../../shared/lib/format";
import { Avatar } from "../../shared/ui/Avatar";
import { Button } from "../../shared/ui/Button";
import { Sheet } from "../../shared/ui/Page";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useReinstate, useSuspendedAccounts } from "./api";
import { AdminArea } from "./components/AdminArea";
import { itemsOf } from "../../shared/api/paging";
import { LoadMoreButton } from "../../shared/ui/LoadMoreButton";

export function AdminSuspensionsPage() {
  return (
    <AdminArea intro="Quem não pode entrar agora. Suspensões com prazo terminam sozinhas.">
      <SuspendedList />
    </AdminArea>
  );
}

function SuspendedList() {
  const suspended = useSuspendedAccounts();
  const accounts = itemsOf(suspended.data);
  return (
    <Sheet label="Contas suspensas">
      <StatusMessage loading={suspended.isPending} error={suspended.error}
        empty={suspended.isSuccess && accounts.length === 0} emptyText="Nenhuma conta suspensa." />
      <ul className="flex flex-col">
        {accounts.map((account) => <SuspendedItem key={account.user.id} account={account} />)}
      </ul>
      <LoadMoreButton query={suspended} />
    </Sheet>
  );
}

function SuspendedItem({ account: { user, since, until } }: { account: SuspendedAccount }) {
  const reinstate = useReinstate();
  return (
    <li className="flex items-center gap-3 border-t border-gray-200 py-3 first:border-t-0">
      <Avatar name={user.name} url={user.avatarUrl} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{user.name} <span className="font-normal text-gray-600">@{user.username}</span></p>
        <p className="text-sm text-gray-600">
          Suspensa {formatRelative(since)}, {until ? `até ${formatDate(until)}` : "sem prazo para terminar"}
        </p>
      </div>
      <Button variant="secondary" disabled={reinstate.isPending} aria-label={`Reativar @${user.username}`}
        onClick={() => reinstate.mutate(user.id)}>Reativar</Button>
    </li>
  );
}
