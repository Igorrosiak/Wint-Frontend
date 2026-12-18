const FOLLOWING_STORAGE_KEY = "followingUsers";

export default function getFollowing(): Promise<string[]> {
  try {
    const stored = localStorage.getItem(FOLLOWING_STORAGE_KEY);
    const parsed = stored ? (JSON.parse(stored) as string[]) : [];
    return Promise.resolve(parsed);
  } catch {
    return Promise.resolve([]);
  }
}
