import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router";
import { RequireAuth } from "../features/auth";
import { AppLayout } from "./AppLayout";
import { HomeRedirect } from "./HomeRedirect";
import { NotFoundPage } from "./NotFoundPage";
import { RouteErrorPage } from "./RouteErrorPage";

// Route-level code splitting: each page ships in its own chunk.
const ProfilePage = lazy(() => import("../features/profile/pages").then((m) => ({ default: m.ProfilePage })));
const BlogPostPage = lazy(() => import("../features/blog/pages").then((m) => ({ default: m.BlogPostPage })));
const FeedPage = lazy(() => import("../features/feed/pages").then((m) => ({ default: m.FeedPage })));
const HashtagPage = lazy(() => import("../features/feed/pages").then((m) => ({ default: m.HashtagPage })));
const PostPage = lazy(() => import("../features/feed/pages").then((m) => ({ default: m.PostPage })));
const NotificationsPage = lazy(() =>
  import("../features/notifications/pages").then((m) => ({ default: m.NotificationsPage })));
const MessagesPage = lazy(() => import("../features/messages/pages").then((m) => ({ default: m.MessagesPage })));
const NewConversationPage = lazy(() =>
  import("../features/messages/pages").then((m) => ({ default: m.NewConversationPage })));
const AdminReportsPage = lazy(() =>
  import("../features/moderation/pages").then((m) => ({ default: m.AdminReportsPage })));
const AdminSuspensionsPage = lazy(() =>
  import("../features/moderation/pages").then((m) => ({ default: m.AdminSuspensionsPage })));
const AccountSettingsPage = lazy(() =>
  import("../features/settings/pages").then((m) => ({ default: m.AccountSettingsPage })));
const BlockedUsersPage = lazy(() =>
  import("../features/moderation/pages").then((m) => ({ default: m.BlockedUsersPage })));
const SignInPage = lazy(() => import("../features/auth/pages").then((m) => ({ default: m.SignInPage })));
const SignUpPage = lazy(() => import("../features/auth/pages").then((m) => ({ default: m.SignUpPage })));
const ForgotPasswordPage = lazy(() =>
  import("../features/auth/pages").then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() =>
  import("../features/auth/pages").then((m) => ({ default: m.ResetPasswordPage })));
const VerifyEmailPage = lazy(() => import("../features/auth/pages").then((m) => ({ default: m.VerifyEmailPage })));

export const routes = [{
  errorElement: <RouteErrorPage />,
  children: [
    { path: "/", element: <HomeRedirect /> },
    { path: "/login", element: <Suspense><SignInPage /></Suspense> },
    { path: "/signup", element: <Suspense><SignUpPage /></Suspense> },
    { path: "/forgot-password", element: <Suspense><ForgotPasswordPage /></Suspense> },
    { path: "/reset-password", element: <Suspense><ResetPasswordPage /></Suspense> },
    { path: "/verify-email", element: <Suspense><VerifyEmailPage /></Suspense> },
    {
      element: <AppLayout />,
      children: [{
        // Inside the layout, so the header stays usable when one page fails.
        errorElement: <RouteErrorPage />,
        children: [
          { path: "/feed", element: <FeedPage /> },
          { path: "/posts/:id", element: <PostPage /> },
          { path: "/tags/:tag", element: <HashtagPage /> },
          { path: "/profile/:username", element: <ProfilePage /> },
          { path: "/blog/:id", element: <BlogPostPage /> },
          { path: "/settings/account", element: <AccountSettingsPage /> },
          {
            element: <RequireAuth />,
            children: [
              { path: "/notifications", element: <NotificationsPage /> },
              { path: "/messages", element: <MessagesPage /> },
              { path: "/messages/new/:username", element: <NewConversationPage /> },
              { path: "/messages/:conversationId", element: <MessagesPage /> },
              { path: "/settings/blocked", element: <BlockedUsersPage /> },
              { path: "/admin/reports", element: <AdminReportsPage /> },
              { path: "/admin/suspensions", element: <AdminSuspensionsPage /> },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      }],
    },
  ],
}];

export const createAppRouter = () => createBrowserRouter(routes);
