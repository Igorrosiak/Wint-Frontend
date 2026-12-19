import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router";
import { AppLayout } from "./AppLayout";
import { HomeRedirect } from "./HomeRedirect";
import { NotFoundPage } from "./NotFoundPage";

// Route-level code splitting: each page ships in its own chunk.
const ProfilePage = lazy(() => import("../features/profile/pages").then((m) => ({ default: m.ProfilePage })));
const BlogPostPage = lazy(() => import("../features/blog/pages").then((m) => ({ default: m.BlogPostPage })));
const FeedPage = lazy(() => import("../features/feed/pages").then((m) => ({ default: m.FeedPage })));
const PostPage = lazy(() => import("../features/feed/pages").then((m) => ({ default: m.PostPage })));
const NotificationsPage = lazy(() =>
  import("../features/notifications/pages").then((m) => ({ default: m.NotificationsPage })));
const SignInPage = lazy(() => import("../features/auth/pages").then((m) => ({ default: m.SignInPage })));
const SignUpPage = lazy(() => import("../features/auth/pages").then((m) => ({ default: m.SignUpPage })));

export const routes = [
  { path: "/", element: <HomeRedirect /> },
  { path: "/login", element: <Suspense><SignInPage /></Suspense> },
  { path: "/signup", element: <Suspense><SignUpPage /></Suspense> },
  {
    element: <AppLayout />,
    children: [
      { path: "/feed", element: <FeedPage /> },
      { path: "/posts/:id", element: <PostPage /> },
      { path: "/notifications", element: <NotificationsPage /> },
      { path: "/profile/:username", element: <ProfilePage /> },
      { path: "/blog/:id", element: <BlogPostPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
