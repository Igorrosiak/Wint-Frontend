import type {
  BlogPost, Comment, CursorPage, Notification, Post, Recommendation, Skill, TokenResponse, UserAccount, UserProfile, Work,
} from "../shared/api/types";

export const ada: UserAccount = {
  id: "0190f0c4-0000-7000-8000-00000000a0a0",
  name: "Ada Lovelace",
  username: "ada",
  email: "ada@wint.dev",
  birthDate: null,
  presentation: "First programmer",
  links: { github: "https://github.com/ada", linkedin: null, instagram: null, facebook: null, twitter: null },
  avatarUrl: null,
  emailVerified: true,
  role: "USER",
};

export const grace: UserAccount = {
  ...ada,
  id: "0190f0c4-0000-7000-8000-00000000b0b0",
  name: "Grace Hopper",
  username: "grace",
  email: "grace@wint.dev",
};

export const profileOf = ({ id, name, username, presentation, links, avatarUrl }: UserAccount): UserProfile => ({
  id, name, username, presentation, links, avatarUrl,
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
  id: "r1", recipientId: ada.id, author: { id: grace.id, name: grace.name, username: grace.username, avatarUrl: null },
  description: "Brilliant", relationship: "Colleague", createdAt: "2024-01-01T00:00:00Z",
};

const authorOf = ({ id, name, username, avatarUrl }: UserAccount) => ({ id, name, username, avatarUrl });

/** Post ids are UUIDv7-like so they sort by time, like the API's: a greater number is a newer post. */
export const postId = (n: number) => `0190f0c4-0000-7000-8000-${String(n).padStart(12, "0")}`;

export const postBy = (author: UserAccount, n: number, overrides: Partial<Post> = {}): Post => ({
  id: postId(n), author: authorOf(author), content: `Post ${n} by ${author.name}`, createdAt: "2026-12-18T10:00:00Z",
  editedAt: null, likeCount: 0, commentCount: 0, likedByMe: false, underReview: false, ...overrides,
});

export const commentBy = (author: UserAccount, postKey: string, n: number): Comment => ({
  id: `c${n}`, postId: postKey, author: authorOf(author), content: `Comment ${n}`, createdAt: "2026-12-18T11:00:00Z",
  underReview: false,
});

export const pageOf = <T>(items: T[], nextCursor: string | null = null): CursorPage<T> => ({ items, nextCursor });

export const notificationFrom = (actor: UserAccount, type: Notification["type"], n: number, read = false): Notification => ({
  id: `n${n}`, type, actor: authorOf(actor), postId: type === "USER_FOLLOWED" ? null : postId(1), commentId: null,
  excerpt: type === "USER_FOLLOWED" ? null : `Excerpt ${n}`, createdAt: "2026-12-18T11:00:00Z", read,
});
