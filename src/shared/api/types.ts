import type { components } from "./schema.gen";

type Schemas = components["schemas"];

/**
 * The API does not publish nullability yet, so the generated response types claim every
 * field is present. These aliases restore the fields that can actually be null.
 */
type WithNullable<T, K extends keyof T> = Omit<T, K> & { [P in K]: T[P] | null };

export type SocialLinks = { [K in keyof Schemas["SocialLinksView"]]: string | null };
export type UserAccount = Omit<WithNullable<Schemas["UserAccount"], "birthDate" | "presentation">, "links"> & {
  links: SocialLinks;
};
export type UserProfile = Omit<WithNullable<Schemas["UserProfile"], "presentation">, "links"> & {
  links: SocialLinks;
};
export type UserSummary = Schemas["UserSummary"];
export type Skill = Schemas["SkillResponse"];
export type PortfolioItem = Schemas["CurriculumResponse"];
export type Work = WithNullable<Schemas["WorkResponse"], "endDate">;
export type BlogSummary = WithNullable<Schemas["BlogSummary"], "image">;
export type BlogPost = WithNullable<Schemas["BlogResponse"], "image">;
export type Recommendation = Omit<Schemas["RecommendationResponse"], "author"> & { author: UserSummary | null };

export type SkillInput = Schemas["SkillRequest"];
export type PortfolioItemInput = Schemas["CurriculumRequest"];
export type WorkInput = Schemas["WorkRequest"];
export type BlogInput = Schemas["BlogRequest"];
export type RecommendationInput = Schemas["RecommendationRequest"];
export type ProfileInput = Schemas["UpdateProfileRequest"];
export type RegisterInput = Schemas["RegisterUserRequest"];
export type LoginInput = Schemas["LoginRequest"];
export type TokenResponse = Omit<Schemas["TokenResponse"], "user"> & { user: UserAccount };
