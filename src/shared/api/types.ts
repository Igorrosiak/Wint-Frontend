import type { components } from "./schema.gen";

type Schemas = components["schemas"];

// Domain names for the generated contract types. Nullability comes from the API itself.
export type SocialLinks = Schemas["SocialLinksView"];
export type UserAccount = Schemas["UserAccount"];
export type UserProfile = Schemas["UserProfile"];
export type UserSummary = Schemas["UserSummary"];
export type Skill = Schemas["SkillResponse"];
export type PortfolioItem = Schemas["CurriculumResponse"];
export type Work = Schemas["WorkResponse"];
export type BlogSummary = Schemas["BlogSummary"];
export type BlogPost = Schemas["BlogResponse"];
export type Recommendation = Schemas["RecommendationResponse"];
export type Post = Schemas["PostView"];
export type Comment = Schemas["CommentView"];
export type LikeState = Schemas["LikeState"];
export type FollowStats = Schemas["FollowStats"];
export type TokenResponse = Schemas["TokenResponse"];
export type Notification = Schemas["NotificationView"];
export type UnreadCount = Schemas["UnreadCount"];
export type Report = Schemas["ReportView"];
export type ReportReason = Schemas["ReportRequest"]["reason"];
export type ReportVerdict = Schemas["ReportDecision"]["verdict"];
export type ReportDecision = Schemas["ReportDecision"];
export type SuspendedAccount = Schemas["SuspendedAccount"];
export type GitHubOverview = Schemas["GitHubOverview"];
export type Conversation = Schemas["ConversationView"];
export type Message = Schemas["MessageView"];

/** Payloads of the live event stream (GET /api/v1/stream), by event name. */
export type LiveEventMap = {
  ready: Record<string, never>;
  notification: Schemas["LiveNotification"];
  post: Schemas["LivePost"];
  read: Schemas["UnreadCount"];
};

/** Frames pushed by the message socket (/api/v1/ws), by type. */
export type SocketEventMap = {
  ready: { type: "ready" };
  message: { type: "message"; message: Message };
  typing: { type: "typing"; conversationId: string; userId: string };
  read: { type: "read"; conversationId: string; userId: string; messageId: string };
  error: { type: "error"; code: string };
};

/** One page of a cursor-paginated list: send `nextCursor` back as `cursor`; null on the last page. */
export type CursorPage<T> = { items: T[]; nextCursor: string | null };

export type SkillInput = Schemas["SkillRequest"];
export type PortfolioItemInput = Schemas["CurriculumRequest"];
export type WorkInput = Schemas["WorkRequest"];
export type BlogInput = Schemas["BlogRequest"];
export type RecommendationInput = Schemas["RecommendationRequest"];
export type ProfileInput = Schemas["UpdateProfileRequest"];
export type RegisterInput = Schemas["RegisterUserRequest"];
export type LoginInput = Schemas["LoginRequest"];
export type PostInput = Schemas["PostRequest"];
export type CommentInput = Schemas["CommentRequest"];
