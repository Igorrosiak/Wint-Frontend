import type { SocialLinks } from "../../shared/api/types";

/** What the meter needs to know about a profile and its sections. */
export type CompletenessInput = {
  avatarUrl: string | null;
  presentation: string | null;
  links: SocialLinks;
  skills: number;
  works: number;
  projects: number;
  articles: number;
};

export type CompletenessItem = {
  id: string;
  label: string;
  hint: string;
  /** Section of the profile page where it is filled in. */
  anchor: string;
  weight: number;
  done: boolean;
};

export type Completeness = { percent: number; items: CompletenessItem[] };

export const MIN_SKILLS = 3;

/**
 * Weights sum to 100 and favor what recruiters look at first: experience, then skills, projects,
 * photo and presentation. Recommendations are left out, since only other people can add them.
 */
export function profileCompleteness(input: CompletenessInput): Completeness {
  const items: CompletenessItem[] = [
    { id: "works", label: "Experiência", hint: "Adicione onde você trabalhou ou trabalha.", anchor: "works",
      weight: 20, done: input.works > 0 },
    { id: "skills", label: `${MIN_SKILLS} habilidades`, hint: "Mostre as tecnologias que você domina.",
      anchor: "skills", weight: 15, done: input.skills >= MIN_SKILLS },
    { id: "projects", label: "Projeto no portfólio", hint: "Um projeto vale mais que mil palavras.",
      anchor: "portfolio", weight: 15, done: input.projects > 0 },
    { id: "photo", label: "Foto de perfil", hint: "Perfis com foto recebem mais visitas.", anchor: "profile",
      weight: 15, done: input.avatarUrl !== null },
    { id: "presentation", label: "Apresentação", hint: "Conte em poucas linhas quem você é.", anchor: "profile",
      weight: 15, done: (input.presentation ?? "").trim().length > 0 },
    { id: "links", label: "GitHub ou LinkedIn", hint: "Ligue seu perfil ao seu código e à sua carreira.",
      anchor: "profile", weight: 10, done: Boolean(input.links.github || input.links.linkedin) },
    { id: "articles", label: "Artigo", hint: "Escreva sobre algo que você aprendeu.", anchor: "blog",
      weight: 10, done: input.articles > 0 },
  ];
  const percent = items.reduce((sum, item) => sum + (item.done ? item.weight : 0), 0);
  return { percent, items };
}
