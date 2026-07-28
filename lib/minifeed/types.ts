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

export type FeedApiPage = {
  items: FeedPost[];
  hasNext: boolean;
  nextCursor: string | null;
};

export type FeedPage = {
  posts: FeedPost[];
  nextCursor: string | null;
};

export type PostComment = {
  id: string;
  postId: string;
  authorId: string;
  authorUsername: string;
  authorAvatarUrl: string | null;
  body: string;
  createdAt: string;
  isOwner: boolean;
};

export type PostDetail = {
  id: string;
  authorName: string;
  authorHandle: string;
  authorAvatarUrl: string | null;
  imageUrl: string;
  imageAlt: string;
  caption: string;
  createdAt: string;
  comments: PostComment[];
};

export type CommentFormState = {
  status: "idle" | "error" | "success";
  message: string;
  body: string;
  authorUsername: string;
  fieldErrors: {
    authorUsername?: string;
    body?: string;
  };
  resetKey: number;
};

export type DeleteCommentResult =
  | { ok: true }
  | { ok: false; message: string };

export type FeedActionResult =
  | { ok: true; page: FeedPage }
  | { ok: false; message: string };
