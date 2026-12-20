import { Button } from "../../../shared/ui/Button";
import { useBlock, useBlockStatus } from "../api";

/** Block or unblock someone, from their profile. Blocking asks first: it also ends any follow. */
export function BlockButton({ userId, name }: { userId: string; name: string }) {
  const { data: blocked } = useBlockStatus(userId, true);
  const block = useBlock(userId);
  if (blocked === undefined) return null;

  const toggle = () => {
    const message = `Bloquear ${name}? Vocês deixam de ver os posts um do outro e de se seguir. ${name} não será avisado(a).`;
    if (blocked || window.confirm(message)) block.mutate(!blocked);
  };
  return (
    <Button variant={blocked ? "secondary" : "danger"} onClick={toggle} disabled={block.isPending}>
      {blocked ? "Desbloquear" : "Bloquear"}
    </Button>
  );
}
