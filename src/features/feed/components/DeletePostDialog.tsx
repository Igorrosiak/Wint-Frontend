import { Button } from "../../../shared/ui/Button";
import { Modal } from "../../../shared/ui/Modal";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { useDeletePost } from "../api";

type Props = { postId: string; open: boolean; onClose: () => void; onDeleted?: () => void };

export function DeletePostDialog({ postId, open, onClose, onDeleted }: Props) {
  const remove = useDeletePost(postId);
  const confirm = async () => {
    try {
      await remove.mutateAsync();
      onClose();
      onDeleted?.();
    } catch {
      // Shown below through remove.error.
    }
  };
  return (
    <Modal open={open} title="Excluir post?" onClose={onClose}>
      <p className="text-gray-600">O post, as curtidas e os comentários dele serão apagados. Isso não pode ser desfeito.</p>
      <StatusMessage error={remove.error} />
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button variant="danger" loading={remove.isPending} onClick={() => void confirm()}>Excluir</Button>
      </div>
    </Modal>
  );
}
