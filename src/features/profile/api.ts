import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../shared/api/client";
import { ApiError, errorMessage, unwrap } from "../../shared/api/problem";
import { sessionStore } from "../../shared/api/session";
import { toastStore } from "../../shared/ui/toast";
import type {
  BlogInput, BlogSummary, PortfolioItem, PortfolioItemInput, ProfileInput, Recommendation,
  RecommendationInput, Skill, SkillInput, UserAccount, UserProfile, Work, WorkInput,
} from "../../shared/api/types";

const path = (userId: string) => ({ params: { path: { userId } } });
const byId = (id: string) => ({ params: { path: { id } } });

export const profileKeys = {
  profile: (username: string) => ["profile", username] as const,
  section: (userId: string, section: string) => ["users", userId, section] as const,
};

/**
 * The member's public GitHub activity, or null when their profile links no GitHub account (or one
 * GitHub does not know). Other errors, such as GitHub being down, are errors.
 */
export function useGitHub(userId: string, linked: boolean) {
  return useQuery({
    queryKey: profileKeys.section(userId, "github"),
    queryFn: async () => {
      try {
        return unwrap(await api.GET("/api/v1/users/{userId}/github", path(userId)));
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    enabled: linked,
    staleTime: 10 * 60_000,
  });
}

export function useProfile(username: string) {
  return useQuery({
    queryKey: profileKeys.profile(username),
    queryFn: async () => unwrap(await api.GET("/api/v1/users/{username}", { params: { path: { username } } })) as UserProfile,
  });
}

export function useUpdateProfile(username: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: ProfileInput) => unwrap(await api.PUT("/api/v1/users/me", { body })) as UserAccount,
    onSuccess: (account) => {
      sessionStore.updateUser(account);
      void queryClient.invalidateQueries({ queryKey: profileKeys.profile(username) });
    },
  });
}

/** Read and write operations of one profile section, wired to the query cache. */
function sectionHooks<T, Input>(section: string, ops: {
  list: (userId: string) => Promise<T[]>;
  create: (input: Input) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
}) {
  const useList = (userId: string) =>
    useQuery({ queryKey: profileKeys.section(userId, section), queryFn: () => ops.list(userId) });

  const useWrite = <V>(userId: string, write: (value: V) => Promise<unknown>, onError?: (error: Error) => void) => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: write,
      onError,
      onSuccess: () => queryClient.invalidateQueries({ queryKey: profileKeys.section(userId, section) }),
    });
  };

  return {
    useList,
    /** Errors are shown by the form that creates the item. */
    useCreate: (userId: string) => useWrite<Input>(userId, ops.create),
    useRemove: (userId: string) => useWrite<string>(userId, ops.remove, (error) => toastStore.error(errorMessage(error))),
  };
}

export const skills = sectionHooks<Skill, SkillInput>("skills", {
  list: async (userId) => unwrap(await api.GET("/api/v1/users/{userId}/skills", path(userId))),
  create: async (body) => unwrap(await api.POST("/api/v1/skills", { body })),
  remove: async (id) => unwrap(await api.DELETE("/api/v1/skills/{id}", byId(id))),
});

export const portfolio = sectionHooks<PortfolioItem, PortfolioItemInput>("curriculums", {
  list: async (userId) => unwrap(await api.GET("/api/v1/users/{userId}/curriculums", path(userId))),
  create: async (body) => unwrap(await api.POST("/api/v1/curriculums", { body })),
  remove: async (id) => unwrap(await api.DELETE("/api/v1/curriculums/{id}", byId(id))),
});

export const works = sectionHooks<Work, WorkInput>("works", {
  list: async (userId) => unwrap(await api.GET("/api/v1/users/{userId}/works", path(userId))) as Work[],
  create: async (body) => unwrap(await api.POST("/api/v1/works", { body })),
  remove: async (id) => unwrap(await api.DELETE("/api/v1/works/{id}", byId(id))),
});

export const blogs = sectionHooks<BlogSummary, BlogInput>("blogs", {
  list: async (userId) => unwrap(await api.GET("/api/v1/users/{userId}/blogs", path(userId))) as BlogSummary[],
  create: async (body) => unwrap(await api.POST("/api/v1/blogs", { body })),
  remove: async (id) => unwrap(await api.DELETE("/api/v1/blogs/{id}", byId(id))),
});

/** Recommendations are written about the profile owner by someone else. */
export function recommendationsFor(recipientId: string) {
  return sectionHooks<Recommendation, RecommendationInput>("recommendations", {
    list: async (userId) =>
      unwrap(await api.GET("/api/v1/users/{userId}/recommendations", path(userId))) as Recommendation[],
    create: async (body) => unwrap(await api.POST("/api/v1/users/{userId}/recommendations", { ...path(recipientId), body })),
    remove: async (id) => unwrap(await api.DELETE("/api/v1/recommendations/{id}", byId(id))),
  });
}

export const AVATAR_TYPES = ["image/jpeg", "image/png"];
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

/**
 * Upload or removal of the signed-in user's photo. The new URL reaches every place that shows it:
 * the session (header), the profile, and the posts already on screen.
 */
export function useAvatar(username: string) {
  const queryClient = useQueryClient();
  const onSuccess = (account: UserAccount) => {
    sessionStore.updateUser(account);
    queryClient.setQueryData<UserProfile>(profileKeys.profile(username),
      (profile) => profile && { ...profile, avatarUrl: account.avatarUrl });
    void queryClient.invalidateQueries({ queryKey: ["posts"] });
  };
  const upload = useMutation({
    mutationFn: async (file: File) => unwrap(await api.PUT("/api/v1/users/me/avatar", {
      // The generated type describes the binary part as a string; the browser sends the File itself.
      body: { file: file as unknown as string },
      bodySerializer: () => {
        const form = new FormData();
        form.append("file", file);
        return form;
      },
    })),
    onSuccess,
  });
  const remove = useMutation({
    mutationFn: async () => unwrap(await api.DELETE("/api/v1/users/me/avatar")),
    onSuccess,
  });
  return { upload, remove };
}
