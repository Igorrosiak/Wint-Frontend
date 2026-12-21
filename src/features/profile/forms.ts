import { z } from "../../shared/lib/zod";
import { toLines, toList } from "../../shared/lib/format";
import type { FieldConfig } from "./components/ResourceFormDialog";

const required = (label: string, max: number) => z.string().trim().min(1, `Informe ${label}`).max(max);
/** Images load over https only (the page's content security policy), and the API refuses the rest. */
const imageUrl = z.url({ protocol: /^https$/, error: "Informe uma URL que comece com https://" });
const optionalImage = z.union([z.literal(""), imageUrl]).transform((v) => v || undefined);

export const skillForm = {
  fields: [
    { name: "name", label: "Nome" },
    { name: "description", label: "Descrição", type: "textarea" },
    { name: "icon", label: "Ícone", hint: "ex.: java, react" },
  ] satisfies FieldConfig[],
  schema: z.object({ name: required("o nome", 80), description: required("a descrição", 500), icon: required("o ícone", 80) }),
};

export const portfolioForm = {
  fields: [
    { name: "name", label: "Nome" },
    { name: "tag", label: "Categoria" },
    { name: "image", label: "Imagem", type: "url" },
  ] satisfies FieldConfig[],
  schema: z.object({ name: required("o nome", 80), tag: required("a categoria", 80), image: imageUrl }),
};

export const workForm = {
  fields: [
    { name: "role", label: "Cargo" },
    { name: "localization", label: "Local" },
    { name: "startDate", label: "Início", type: "date" },
    { name: "endDate", label: "Fim", type: "date", hint: "vazio se for o atual" },
    { name: "tags", label: "Tecnologias", hint: "separadas por vírgula" },
    { name: "occupations", label: "Atividades", type: "textarea", hint: "uma por linha" },
  ] satisfies FieldConfig[],
  schema: z
    .object({
      role: required("o cargo", 120),
      localization: required("o local", 120),
      startDate: z.iso.date("Informe a data de início"),
      endDate: z.union([z.literal(""), z.iso.date()]).transform((v) => v || undefined),
      tags: z.string().transform(toList),
      occupations: z.string().transform(toLines),
    })
    .refine((w) => !w.endDate || w.endDate >= w.startDate, { path: ["endDate"], message: "O fim deve ser após o início" }),
};

export const blogForm = {
  fields: [
    { name: "title", label: "Título" },
    { name: "description", label: "Resumo", type: "textarea" },
    { name: "content", label: "Conteúdo", type: "textarea" },
    { name: "image", label: "Imagem de capa", type: "url", hint: "opcional" },
  ] satisfies FieldConfig[],
  schema: z.object({
    title: required("o título", 160),
    description: required("o resumo", 500),
    content: required("o conteúdo", 100_000),
    image: optionalImage,
  }),
};

export const recommendationForm = {
  fields: [
    { name: "relationship", label: "Relação", hint: "ex.: trabalhamos juntos" },
    { name: "description", label: "Recomendação", type: "textarea" },
  ] satisfies FieldConfig[],
  schema: z.object({ relationship: required("a relação", 120), description: required("a recomendação", 2000) }),
};
