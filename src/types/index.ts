export interface Creator {
  id: string;
  name: string;
  handle: string;
  followers: number;
  posts: number;
  isFollowing: boolean;
  avatar: string;
  lastUpdated?: string;
}
