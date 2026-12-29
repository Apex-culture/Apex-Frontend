import { requestData } from '../http/httpClient';
import {
  COMMENT_REPORT_REASONS,
  REPORT_DESCRIPTION_MAX_LENGTH,
  type CommentReportReason,
} from './comment.service';

export type ContentReportReason = CommentReportReason;
export const CONTENT_REPORT_REASONS = COMMENT_REPORT_REASONS;
export { REPORT_DESCRIPTION_MAX_LENGTH };

export interface MyReportItem {
  id: string;
  targetType: 'POST' | 'COMMENT';
  postId: string | null;
  commentId: string | null;
  reason: ContentReportReason;
  description: string | null;
  status: 'PENDING' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
}

export interface CreatePostReportResult {
  report: {
    id: string;
    targetType: 'POST' | 'COMMENT';
    postId: string | null;
    commentId: string | null;
    reason: ContentReportReason;
    description: string | null;
    status: 'PENDING' | 'RESOLVED' | 'DISMISSED';
    createdAt: string;
  };
}

export const ReportService = {
  getMyReports(): Promise<MyReportItem[]> {
    return requestData<MyReportItem[]>({
      url: '/reports/me',
      method: 'GET',
      requiresAuth: true,
    });
  },

  createPostReport(payload: {
    postId: string;
    reason: ContentReportReason;
    description?: string;
  }): Promise<CreatePostReportResult> {
    return requestData<CreatePostReportResult>({
      url: '/reports',
      method: 'POST',
      data: {
        targetType: 'POST',
        postId: payload.postId,
        reason: payload.reason,
        description: payload.description,
      },
      requiresAuth: true,
    });
  },
};
