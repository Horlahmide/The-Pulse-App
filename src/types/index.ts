export interface Creator {
  id: string;
  name: string;
  handle: string;
  followers: number;
  baseFollowers: number;
  pulseOffset: number;
  posts: number;
  isFollowing: boolean;
  avatar: string;
  lastUpdated?: string;
  // Detail fields (from prefetch/individual fetch)
  bio?: string;
  location?: string;
  joined?: string;
}

export interface CreatorDetails {
  id: string;
  bio: string;
  location: string;
  joined: string;
}
