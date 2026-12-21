import { z } from "../../../shared/lib/zod";
import type { UserProfile } from "../../../shared/api/types";
import { useUpdateProfile } from "../api";
import { ResourceFormDialog, type FieldConfig } from "./ResourceFormDialog";

const optionalUrl = z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "Informe uma URL válida" }).max(255)]).transform((v) => v || undefined);

const schema = z.object({
  name: z.string().trim().min(1, "Informe seu nome").max(120),
  presentation: z.string().max(1000).transform((v) => v || undefined),
  github: optionalUrl,
  linkedin: optionalUrl,
  instagram: optionalUrl,
  facebook: optionalUrl,
  twitter: optionalUrl,
});

const fields: FieldConfig[] = [
  { name: "name", label: "Nome" },
  { name: "presentation", label: "Apresentação", type: "textarea" },
  { name: "linkedin", label: "LinkedIn", type: "url" },
  { name: "github", label: "GitHub", type: "url" },
  { name: "instagram", label: "Instagram", type: "url" },
  { name: "facebook", label: "Facebook", type: "url" },
  { name: "twitter", label: "X (Twitter)", type: "url" },
];

type EditProfileDialogProps = { profile: UserProfile; open: boolean; onClose: () => void };

export function EditProfileDialog({ profile, open, onClose }: EditProfileDialogProps) {
  const update = useUpdateProfile(profile.username);

  return (
    <ResourceFormDialog
      key={open ? "open" : "closed"}
      open={open}
      title="Editar perfil"
      fields={fields}
      schema={schema}
      defaultValues={{ name: profile.name, presentation: profile.presentation ?? "", ...nonNull(profile.links) }}
      onClose={onClose}
      onSubmit={({ name, presentation, ...links }) => update.mutateAsync({ name, presentation, links })}
    />
  );
}

function nonNull(links: UserProfile["links"]): Record<string, string> {
  return Object.fromEntries(Object.entries(links).map(([key, value]) => [key, value ?? ""]));
}
