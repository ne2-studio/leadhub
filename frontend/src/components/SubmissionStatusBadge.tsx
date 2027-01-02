import type { ComponentProps } from 'react';
import { StatusBadge } from '@ne2-studio/ui/status-badge';
import type { SubmissionStatus } from '../types';

const TONE: Record<SubmissionStatus, ComponentProps<typeof StatusBadge>['tone']> = {
  Ham: 'positive',
  SuspectedSpam: 'warning',
  Spam: 'negative',
  PendingReview: 'neutral',
};

export const STATUS_LABEL: Record<SubmissionStatus, string> = {
  Ham: 'Ham',
  SuspectedSpam: 'Suspected spam',
  Spam: 'Spam',
  PendingReview: 'Pending review',
};

export function SubmissionStatusBadge({ status }: { status: SubmissionStatus }) {
  return <StatusBadge tone={TONE[status]}>{STATUS_LABEL[status]}</StatusBadge>;
}
