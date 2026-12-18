const FOLLOWING_STORAGE_KEY = "followingUsers";

const getStoredFollowing = (): string[] => {
  try {
    const stored = localStorage.getItem(FOLLOWING_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as string[]) : [];
  } catch {
    return [];
  }
};

export default function followUser(userId: string): Promise<{ success: boolean }> {
  const following = getStoredFollowing();
  const updatedFollowing = following.includes(userId) ? following : [...following, userId];
  localStorage.setItem(FOLLOWING_STORAGE_KEY, JSON.stringify(updatedFollowing));
  return Promise.resolve({ success: true });
}
