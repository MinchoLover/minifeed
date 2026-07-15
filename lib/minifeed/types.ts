export type RecentComment = {
  id: string;
  body: string;
  createdAt: string;
  authorUsername: string;
};

export type FeedPost = {
  id: string;
  authorName: string;
  authorHandle: string;
  authorAvatarUrl: string | null;
  imageUrl: string;
  imageAlt: string;
  caption: string;
  createdAt: string;
  commentCount: number;
  recentComments: RecentComment[];
};

export type FeedPage = {
  posts: FeedPost[];
  nextCursor: string | null;
};

export type FeedActionResult =
  | { ok: true; page: FeedPage }
  | { ok: false; message: string };
