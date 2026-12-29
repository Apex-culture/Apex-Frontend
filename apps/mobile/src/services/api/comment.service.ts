import { requestData } from '../http/httpClient';

export const COMMENT_MAX_LENGTH = 500;
export const REPORT_DESCRIPTION_MAX_LENGTH = 300;

export type CommentSortOrder = 'newest' | 'oldest';

export type CommentReportReason =
  | 'INACCURATE_INFO'
  | 'SPAM_OR_ADS'
  | 'INAPPROPRIATE_LANGUAGE'
  | 'COPYRIGHT_VIOLATION'
  | 'OTHER';

export const COMMENT_REPORT_REASONS: Array<{
  value: CommentReportReason;
  label: string;
}> = [
  { value: 'INACCURATE_INFO', label: 'Thông tin làng nghề chưa chính xác' },
  { value: 'SPAM_OR_ADS', label: 'Spam / Quảng cáo' },
  { value: 'INAPPROPRIATE_LANGUAGE', label: 'Ngôn từ không phù hợp' },
  { value: 'COPYRIGHT_VIOLATION', label: 'Vi phạm bản quyền' },
];

export interface CommentAuthor {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  role: string;
  isVerifiedArtisan: boolean;
}

export interface PostComment {
  id: string;
  postId: string;
  parentId: string | null;
  content: string;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
  hasReported: boolean;
  author: CommentAuthor;
  replies?: PostComment[];
  repliesCount?: number;
}

export interface CommentsPageResult {
  comments: PostComment[];
  meta: {
    page: number;
    limit: number;
    total: number;
    topLevelTotal?: number;
    hasMore: boolean;
  };
}

export interface CreateCommentResult {
  comment: PostComment;
  commentsCount: number;
  comments_count: number;
}

export interface UpdateCommentResult {
  comment: PostComment;
}

export interface DeleteCommentResult {
  deletedCommentId: string;
  postId: string;
  commentsCount: number;
  comments_count: number;
}

export interface ReportCommentResult {
  report: {
    id: string;
    targetType: 'COMMENT' | 'POST';
    commentId: string | null;
    reason: CommentReportReason;
    description: string | null;
    status: 'PENDING' | 'RESOLVED' | 'DISMISSED';
    createdAt: string;
  };
}

export const CommentService = {
  getPostComments(
    postId: string,
    page = 1,
    limit = 20,
    sort: CommentSortOrder = 'newest'
  ): Promise<CommentsPageResult> {
    return requestData<CommentsPageResult>({
      url: `/posts/${encodeURIComponent(postId)}/comments`,
      method: 'GET',
      params: { page, limit, sort },
    });
  },

  createComment(
    postId: string,
    content: string,
    parentId?: string
  ): Promise<CreateCommentResult> {
    return requestData<CreateCommentResult>({
      url: `/posts/${encodeURIComponent(postId)}/comments`,
      method: 'POST',
      data: parentId ? { content, parentId } : { content },
      requiresAuth: true,
    });
  },

  updateComment(
    commentId: string,
    content: string
  ): Promise<UpdateCommentResult> {
    return requestData<UpdateCommentResult>({
      url: `/comments/${encodeURIComponent(commentId)}`,
      method: 'PATCH',
      data: { content },
      requiresAuth: true,
    });
  },

  deleteComment(commentId: string): Promise<DeleteCommentResult> {
    return requestData<DeleteCommentResult>({
      url: `/comments/${encodeURIComponent(commentId)}`,
      method: 'DELETE',
      requiresAuth: true,
    });
  },

  reportComment(
    commentId: string,
    payload: { reason: CommentReportReason; description?: string }
  ): Promise<ReportCommentResult> {
    return requestData<ReportCommentResult>({
      url: `/comments/${encodeURIComponent(commentId)}/report`,
      method: 'POST',
      data: payload,
      requiresAuth: true,
    });
  },
};
