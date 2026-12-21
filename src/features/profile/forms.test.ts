import { describe, expect, it } from "vitest";
import { blogForm, portfolioForm, workForm } from "./forms";

describe("profile forms", () => {
  it("accept only images the page can show: https ones", () => {
    const project = { name: "Wint", tag: "Web" };

    expect(portfolioForm.schema.safeParse({ ...project, image: "https://example.com/a.png" }).success).toBe(true);
    expect(portfolioForm.schema.safeParse({ ...project, image: "http://example.com/a.png" }).success).toBe(false);
    expect(portfolioForm.schema.safeParse({ ...project, image: "javascript:alert(1)" }).success).toBe(false);
  });

  it("send no cover for an article without one", () => {
    const article = blogForm.schema.parse({ title: "T", description: "D", content: "C", image: "" });
    expect(article.image).toBeUndefined();
  });

  it("read one activity per line, commas included", () => {
    const work = workForm.schema.parse({
      role: "Dev", localization: "Remote", startDate: "2024-01-01", endDate: "",
      tags: "Java, React", occupations: "Built APIs, queues and jobs\nLed the team",
    });
    expect(work.tags).toEqual(["Java", "React"]);
    expect(work.occupations).toEqual(["Built APIs, queues and jobs", "Led the team"]);
  });
});
