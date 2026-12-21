import type { SuspendedAccount } from "../../shared/api/types";
import { formatDate, formatRelative } from "../../shared/lib/format";
import { Avatar } from "../../shared/ui/Avatar";
import { Button } from "../../shared/ui/Button";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useReinstate, useSuspendedAccounts } from "./api";
import { AdminArea } from "./components/AdminArea";

export function AdminSuspensionsPage() {
  return (
    <AdminArea intro="Quem não pode entrar agora. Suspensões com prazo terminam sozinhas.">
      <SuspendedList />
    </AdminArea>
  );
}

function SuspendedList() {
  const suspended = useSuspendedAccounts();
  const accounts = suspended.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <>
      <StatusMessage loading={suspended.isPending} error={suspended.error}
        empty={suspended.isSuccess && accounts.length === 0} emptyText="Nenhuma conta suspensa." />
      <ul className="flex flex-col gap-3">
        {accounts.map((account) => <SuspendedItem key={account.user.id} account={account} />)}
      </ul>
      {suspended.hasNextPage && (
        <button type="button" onClick={() => void suspended.fetchNextPage()} className="mt-4 text-brand-700 hover:underline">
          Carregar mais
        </button>
      )}
    </>
  );
}

function SuspendedItem({ account: { user, since, until } }: { account: SuspendedAccount }) {
  const reinstate = useReinstate();
  return (
    <li className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
      <Avatar name={user.name} url={user.avatarUrl} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{user.name} <span className="font-normal text-gray-500">@{user.username}</span></p>
        <p className="text-sm text-gray-500">
          Suspensa {formatRelative(since)}, {until ? `até ${formatDate(until)}` : "sem prazo para terminar"}
        </p>
      </div>
      <Button variant="secondary" disabled={reinstate.isPending} aria-label={`Reativar @${user.username}`}
        onClick={() => reinstate.mutate(user.id)}>Reativar</Button>
    </li>
  );
}
