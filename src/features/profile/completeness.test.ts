import { describe, expect, it } from "vitest";
import { profileCompleteness, type CompletenessInput } from "./completeness";

const empty: CompletenessInput = {
  avatarUrl: null, presentation: null,
  links: { github: null, linkedin: null, instagram: null, facebook: null, twitter: null },
  skills: 0, works: 0, projects: 0, articles: 0,
};

describe("profileCompleteness", () => {
  it("starts at zero with every item missing", () => {
    const { percent, items } = profileCompleteness(empty);

    expect(percent).toBe(0);
    expect(items.every((item) => !item.done)).toBe(true);
    expect(items.reduce((sum, item) => sum + item.weight, 0)).toBe(100);
  });

  it("reaches 100 when everything is filled in", () => {
    const full = profileCompleteness({
      ...empty, avatarUrl: "/api/v1/media/a.jpg", presentation: "Backend developer",
      links: { ...empty.links, linkedin: "https://linkedin.com/in/ada" },
      skills: 3, works: 1, projects: 2, articles: 1,
    });

    expect(full.percent).toBe(100);
  });

  it("asks for three skills and ignores a blank presentation", () => {
    const { percent, items } = profileCompleteness({ ...empty, skills: 2, presentation: "   " });

    expect(percent).toBe(0);
    expect(items.find((item) => item.id === "skills")?.label).toBe("3 habilidades");
  });
});
