import type { Notification } from "../../shared/api/types";

/** What happened, in words, and where the notification leads. */
export function describe(notification: Notification): { action: string; href: string } {
  const post = notification.postId ? `/posts/${notification.postId}` : `/profile/${notification.actor.username}`;
  switch (notification.type) {
    case "POST_LIKED":
      return { action: "curtiu seu post", href: post };
    case "POST_COMMENTED":
      return { action: "comentou no seu post", href: post };
    case "MENTIONED":
      return { action: notification.commentId ? "mencionou você em um comentário" : "mencionou você em um post", href: post };
    case "USER_FOLLOWED":
      return { action: "começou a seguir você", href: `/profile/${notification.actor.username}` };
  }
}
