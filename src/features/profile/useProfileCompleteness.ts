import type { SocialLinks } from "../../shared/api/types";
import { blogs, portfolio, skills, works } from "./api";
import { profileCompleteness, type Completeness } from "./completeness";

type Owner = { id: string; avatarUrl: string | null; presentation: string | null; links: SocialLinks };

/**
 * Reads the same queries as the profile sections, so on the profile page it costs no request and
 * updates as soon as a section changes. Null until every section has loaded.
 */
export function useProfileCompleteness(owner: Owner): Completeness | null {
  const lists = [skills.useList(owner.id), works.useList(owner.id), portfolio.useList(owner.id),
    blogs.useList(owner.id)] as const;
  const [skillList, workList, projectList, articleList] = lists.map((list) => list.data);
  if (!skillList || !workList || !projectList || !articleList) return null;
  return profileCompleteness({
    avatarUrl: owner.avatarUrl, presentation: owner.presentation, links: owner.links,
    skills: skillList.length, works: workList.length, projects: projectList.length, articles: articleList.length,
  });
}
