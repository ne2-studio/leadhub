import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@ne2-studio/ui/button';
import { CardFooter } from '@ne2-studio/ui/card';
import { DataTable, LinkedRow, RowLink } from '@ne2-studio/ui/data-table';
import { PageHeader } from '@ne2-studio/ui/page-header';
import { Segmented } from '@ne2-studio/ui/segmented';
import { TableCell } from '@ne2-studio/ui/table';
import { Form, SubmissionStatus } from '../types';
import { useSubmissionStore } from '../store/useSubmissionStore';
import { SubmissionDetail } from './SubmissionDetail';
import { STATUS_LABEL, SubmissionStatusBadge } from './SubmissionStatusBadge';

interface SubmissionsProps {
  forms: Form[];
}

const PAGE_SIZE = 50;

const ALL = 'All';

const STATUS_FILTERS: { label: string; value: SubmissionStatus | typeof ALL }[] = [
  { label: 'All', value: ALL },
  ...(['Ham', 'SuspectedSpam', 'Spam', 'PendingReview'] as const).map((value) => ({ label: STATUS_LABEL[value], value })),
];

export function Submissions({ forms }: SubmissionsProps) {
  const { formId, submissionId } = useParams<{ formId: string; submissionId?: string }>();
  const navigate = useNavigate();
  const {
    submissions, page, pageSize, totalItems, isLoading, error,
    selectedSubmission, isDetailLoading, detailError,
    fetchSubmissions, fetchSubmissionDetail, clearSelectedSubmission,
  } = useSubmissionStore();
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | undefined>(undefined);

  const form = forms.find((f) => f.id === formId);

  useEffect(() => {
    if (formId) fetchSubmissions(formId, 1, PAGE_SIZE, statusFilter);
  }, [formId, statusFilter]);

  useEffect(() => {
    if (submissionId) fetchSubmissionDetail(submissionId);
  }, [submissionId]);

  const formatDate = (val: string) =>
    new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(val));

  const totalPages = Math.max(1, Math.ceil((totalItems ?? 0) / pageSize));

  const goToPage = (nextPage: number) => {
    if (formId) fetchSubmissions(formId, nextPage, PAGE_SIZE, statusFilter);
  };

  return (
    <>
      <PageHeader
        back={{ to: '/forms', label: 'Back to forms' }}
        title={form ? `Submissions — ${form.name}` : 'Submissions'}
        // Sin total aún, un espacio que guarda el sitio para que la página no salte.
        description={totalItems === null ? '\u00a0' : `${totalItems} total submission${totalItems === 1 ? '' : 's'}.`}
      />

      <Segmented
        label="Status"
        value={statusFilter ?? ALL}
        onChange={(value) => setStatusFilter(value === ALL ? undefined : value)}
        options={STATUS_FILTERS}
      />

      <DataTable
        label="Submissions"
        columns={[{ label: 'Received' }, { label: 'IP address' }, { label: 'Preview' }, { label: 'Status' }]}
        loading={isLoading && 'Loading…'}
        empty={
          error === null ? (
            'No submissions yet.'
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div role="alert">
                <p className="font-medium text-foreground">The submissions could not be loaded.</p>
                <p className="wrap-anywhere">{error}</p>
              </div>
              <Button onClick={() => goToPage(page)}>Retry</Button>
            </div>
          )
        }
        footer={
          totalPages > 1 && (
            <CardFooter className="justify-between">
              <span className="text-muted-foreground tabular-nums">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous page"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                >
                  <ChevronLeft />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next page"
                  disabled={page >= totalPages}
                  onClick={() => goToPage(page + 1)}
                >
                  <ChevronRight />
                </Button>
              </div>
            </CardFooter>
          )
        }
      >
        {submissions.map((submission) => {
          const to = `/forms/${formId}/submissions/${submission.id}`;
          return (
            <LinkedRow key={submission.id} to={to}>
              <TableCell className="text-muted-foreground">
                <RowLink>{formatDate(submission.createdAt)}</RowLink>
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">{submission.ipAddress ?? '—'}</TableCell>
              <TableCell className="min-w-64 font-medium whitespace-normal wrap-anywhere">{submission.preview}</TableCell>
              <TableCell>
                <SubmissionStatusBadge status={submission.status} />
              </TableCell>
            </LinkedRow>
          );
        })}
      </DataTable>

      {submissionId && (
        <SubmissionDetail
          submission={selectedSubmission}
          isLoading={isDetailLoading}
          error={detailError}
          onRetry={() => fetchSubmissionDetail(submissionId)}
          onClose={() => {
            clearSelectedSubmission();
            navigate(`/forms/${formId}/submissions`);
          }}
        />
      )}
    </>
  );
}
