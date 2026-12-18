import type { BlogPost, Recommendation, Skill, TokenResponse, UserAccount, UserProfile, Work } from "../shared/api/types";

export const ada: UserAccount = {
  id: "0190f0c4-0000-7000-8000-00000000a0a0",
  name: "Ada Lovelace",
  username: "ada",
  email: "ada@wint.dev",
  birthDate: null,
  presentation: "First programmer",
  links: { github: "https://github.com/ada", linkedin: null, instagram: null, facebook: null, twitter: null },
};

export const grace: UserAccount = {
  ...ada,
  id: "0190f0c4-0000-7000-8000-00000000b0b0",
  name: "Grace Hopper",
  username: "grace",
  email: "grace@wint.dev",
};

export const profileOf = ({ id, name, username, presentation, links }: UserAccount): UserProfile => ({
  id, name, username, presentation, links,
});

export const tokenFor = (user: UserAccount): TokenResponse => ({
  accessToken: `token-${user.username}`, tokenType: "Bearer", expiresIn: 900, user,
});

export const skill: Skill = { id: "s1", ownerId: ada.id, name: "Java", description: "Spring Boot", icon: "java" };

export const work: Work = {
  id: "w1", ownerId: ada.id, role: "Backend Developer", localization: "Florianópolis",
  startDate: "2023-01-01", endDate: null, tags: ["Java"], occupations: ["APIs"],
};

export const blogPost: BlogPost = {
  id: "b1", ownerId: ada.id, title: "Notes on the Analytical Engine", description: "Short",
  content: "Full article body", image: null, publishedAt: "2024-02-03T10:00:00Z",
};

export const recommendation: Recommendation = {
  id: "r1", recipientId: ada.id, author: { id: grace.id, name: grace.name, username: grace.username },
  description: "Brilliant", relationship: "Colleague", createdAt: "2024-01-01T00:00:00Z",
};
