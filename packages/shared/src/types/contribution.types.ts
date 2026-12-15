export type ContributionType = 'video' | 'photo' | 'interview';

export type ModerationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REVISION_REQUESTED'
  | 'REJECTED'
  | 'PUBLISHED';

export interface ContributionSubmission {
  id: string;
  title: string;
  description: string;
  village_id: string;
  village_name: string;
  type: ContributionType;
  media_url: string;
  attribution_name: string;
  contributor_role: 'Nghệ nhân' | 'Cộng tác viên';
  source_note: string;
  consent_verified: boolean;
  status: ModerationStatus;
  reviewer_note?: string;
  submitted_at: string;
}
