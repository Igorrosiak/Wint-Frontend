import { BsGithub } from "react-icons/bs";
import { FaCodeBranch, FaStar } from "react-icons/fa";
import type { GitHubOverview } from "../../../shared/api/types";
import { formatRelative } from "../../../shared/lib/format";
import { Section } from "../../../shared/ui/Section";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { useGitHub } from "../api";

type GitHubSectionProps = { userId: string; githubLink: string | null; isOwner: boolean };

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/**
 * The member's public GitHub activity, read by the API from the account their profile links to.
 * Visitors see it only once there is something to show, so the page does not jump; the owner also
 * sees it loading, failing, or that GitHub does not know the linked account.
 */
export function GitHubSection({ userId, githubLink, isOwner }: GitHubSectionProps) {
  const github = useGitHub(userId, githubLink !== null);
  if (githubLink === null || (!isOwner && !github.data)) {
    return null;
  }
  return (
    <Section id="github" eyebrow="GitHub" title="No GitHub" tinted
      action={github.data && <a href={github.data.profileUrl} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center gap-2 font-medium text-brand-700 hover:underline">
        <BsGithub aria-hidden /> @{github.data.login}
      </a>}>
      <StatusMessage loading={github.isPending} />
      {github.isError && <p role="alert" className="text-gray-600">Não foi possível carregar os dados do GitHub agora. Tente mais tarde.</p>}
      {github.isSuccess && github.data === null && (
        <p className="text-gray-600">Não encontramos a conta do GitHub do seu perfil. Confira o link em “Editar perfil”.</p>
      )}
      {github.data && <Overview overview={github.data} />}
    </Section>
  );
}

function Overview({ overview }: { overview: GitHubOverview }) {
  const total = overview.languages.reduce((sum, language) => sum + language.repositories, 0);
  return (
    <div className="flex flex-col gap-6">
      <p className="text-gray-600">
        {plural(overview.publicRepos, "repositório público", "repositórios públicos")} ·{" "}
        {plural(overview.followers, "seguidor", "seguidores")}
      </p>
      {overview.languages.length > 0 && (
        <ul aria-label="Linguagens mais usadas" className="flex flex-wrap gap-2">
          {overview.languages.map((language) => (
            <li key={language.name} className="rounded-full bg-white px-3 py-1 text-sm shadow-xs">
              {language.name} <span className="text-gray-500">{Math.round((language.repositories / total) * 100)}%</span>
            </li>
          ))}
        </ul>
      )}
      {overview.repositories.length === 0
        ? <p className="text-gray-600">Nenhum repositório público próprio ainda.</p>
        : <RepositoryGrid overview={overview} />}
      <p className="text-xs text-gray-400">Atualizado {formatRelative(overview.fetchedAt)}.</p>
    </div>
  );
}

function RepositoryGrid({ overview }: { overview: GitHubOverview }) {
  return (
    <ul aria-label="Repositórios em destaque" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {overview.repositories.map((repo) => (
        <li key={repo.name}>
          <article className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
            <h3 className="font-semibold">
              <a href={repo.url} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">{repo.name}</a>
            </h3>
            {repo.description && <p className="mt-2 line-clamp-3 flex-1 text-sm text-gray-600">{repo.description}</p>}
            <p className="mt-3 flex items-center gap-4 text-sm text-gray-500">
              {repo.language && <span>{repo.language}</span>}
              <span aria-label={plural(repo.stars, "estrela", "estrelas")} className="inline-flex items-center gap-1"><FaStar aria-hidden /> {repo.stars}</span>
              <span aria-label={plural(repo.forks, "fork", "forks")} className="inline-flex items-center gap-1"><FaCodeBranch aria-hidden /> {repo.forks}</span>
            </p>
          </article>
        </li>
      ))}
    </ul>
  );
}
