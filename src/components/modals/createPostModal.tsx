import { useEffect, useState } from "react";
import { PostPayload } from "../../types/post";

interface CreatePostModalProps {
  isOpen: boolean;
  title: string;
  initialData?: PostPayload;
  isLoading?: boolean;
  onClose: () => void;
  onSubmit: (payload: PostPayload) => void;
}

const CreatePostModal = ({
  isOpen,
  title,
  initialData,
  isLoading,
  onClose,
  onSubmit,
}: CreatePostModalProps) => {
  const [formData, setFormData] = useState<PostPayload>({
    title: "",
    content: "",
    image: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      return;
    }

    setFormData({ title: "", content: "", image: "" });
  }, [initialData, isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = () => {
    if (formData.title.trim().length < 10) {
      alert("O titulo deve ter ao menos 10 caracteres.");
      return;
    }

    if (formData.content.trim().length < 20) {
      alert("O conteudo deve ter ao menos 20 caracteres.");
      return;
    }

    onSubmit({
      title: formData.title.trim(),
      content: formData.content.trim(),
      image: formData.image?.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-2xl bg-white rounded-xl p-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        <div className="mt-4 flex flex-col gap-3">
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="Titulo"
            className="h-11 border border-gray-300 rounded-lg px-3"
          />
          <textarea
            value={formData.content}
            onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
            placeholder="Conteudo"
            rows={8}
            className="border border-gray-300 rounded-lg p-3"
          />
          <input
            type="text"
            value={formData.image}
            onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
            placeholder="URL da imagem (opcional)"
            className="h-11 border border-gray-300 rounded-lg px-3"
          />
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            className="px-4 py-2 rounded-lg border border-gray-300"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-[#2C1586] text-white disabled:opacity-70"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
