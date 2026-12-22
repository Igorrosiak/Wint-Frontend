import type { ReactNode } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { useSession } from "../auth";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Avatar } from "../../shared/ui/Avatar";
import { Band, Overlap, PageTitle } from "../../shared/ui/Page";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useConversationWith, usePerson, useStartConversation } from "./api";
import { Composer } from "./components/Composer";
import { ConversationList } from "./components/ConversationList";
import { Thread } from "./components/Thread";

/** Inbox and open conversation side by side; on small screens, one at a time. */
export function MessagesPage() {
  const { conversationId } = useParams();
  return (
    <Layout open={Boolean(conversationId)}>
      {(me) => conversationId
        ? <Thread key={conversationId} conversationId={conversationId} me={me} />
        : <p className="m-auto p-6 text-gray-600">Escolha uma conversa.</p>}
    </Layout>
  );
}

/** "Mensagem" on a profile: the existing conversation, or a first message. */
export function NewConversationPage() {
  const { username = "" } = useParams();
  return <Layout open>{(me) => <NewConversation username={username} me={me} />}</Layout>;
}

function Layout({ open, children }: { open: boolean; children: (me: string) => ReactNode }) {
  usePageTitle("Mensagens");
  const session = useSession();
  if (session.status !== "authenticated") return null;
  const me = session.user.id;
  return (
    <main>
      <Band><PageTitle>Mensagens</PageTitle></Band>
      <Overlap>
        <div className="grid h-[max(480px,min(72dvh,760px))] grid-cols-1 overflow-hidden rounded-[20px] bg-white md:grid-cols-[20rem_1fr]">
          <div className={`min-h-0 border-gray-200 md:border-r ${open ? "hidden md:block" : ""}`}><ConversationList me={me} /></div>
          <div className={`min-h-0 min-w-0 flex-col ${open ? "flex" : "hidden md:flex"}`}>{children(me)}</div>
        </div>
      </Overlap>
    </main>
  );
}

function NewConversation({ username, me }: { username: string; me: string }) {
  const person = usePerson(username);
  const existing = useConversationWith(person.data?.id);
  const start = useStartConversation();
  const navigate = useNavigate();

  if (person.data?.id === me) return <Navigate to="/messages" replace />;
  if (existing.data) return <Navigate to={`/messages/${existing.data.id}`} replace />;
  if (!person.data || existing.isPending) {
    return <div className="p-6"><StatusMessage loading={person.isPending || existing.isPending} error={person.error ?? existing.error} /></div>;
  }
  const recipient = person.data;
  return (
    <section aria-label={`Nova conversa com ${recipient.name}`} className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-gray-200 px-5 py-4 sm:px-6">
        <Avatar name={recipient.name} url={recipient.avatarUrl} />
        <span className="font-bold">{recipient.name}</span>
      </header>
      <p className="m-auto p-6 text-center text-gray-600">Comece a conversa com {recipient.name}.</p>
      <Composer autoFocus onSend={async (body) => {
        const message = await start.mutateAsync({ recipientId: recipient.id, body });
        await navigate(`/messages/${message.conversationId}`, { replace: true });
      }} />
    </section>
  );
}
