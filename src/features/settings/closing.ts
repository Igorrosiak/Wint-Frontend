import type { Closing } from "./api";

/** What closing the account does, said the same way on the page and in the dialog. */
export const closingCopy: Record<Closing, { title: string; confirm: string; consequences: string[] }> = {
  deactivation: {
    title: "Desativar conta",
    confirm: "Desativar",
    consequences: [
      "Seu perfil, posts, comentários e conversas somem para todo mundo.",
      "Nada é apagado: para reativar, é só entrar de novo com seu e-mail e senha.",
      "Você sai de todos os dispositivos.",
    ],
  },
  deletion: {
    title: "Excluir conta",
    confirm: "Excluir minha conta",
    consequences: [
      "Sua conta some para todo mundo agora e é apagada de vez em 14 dias.",
      "Mudou de ideia? Entrar de novo dentro desse prazo cancela a exclusão.",
      "Depois disso, perfil, currículo, posts, comentários e artigos são apagados, e suas conversas também, inclusive para as outras pessoas.",
    ],
  },
};
