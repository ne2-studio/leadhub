import { useEffect } from 'react';
import { FileText, Inbox } from 'lucide-react';
import { CardHeader, CardTitle } from '@ne2-studio/ui/card';
import { DataTable, LinkedRow, RowLink } from '@ne2-studio/ui/data-table';
import { PageHeader } from '@ne2-studio/ui/page-header';
import { StatCard } from '@ne2-studio/ui/stat-card';
import { TableCell } from '@ne2-studio/ui/table';
import { Form } from '../types';
import { useSubmissionStore } from '../store/useSubmissionStore';

interface DashboardProps {
  forms: Form[];
  totalForms: number;
  totalSubmissions: number;
}

export function Dashboard({ forms, totalForms, totalSubmissions }: DashboardProps) {
  const { recentSubmissions, isRecentLoading, fetchRecentSubmissions } = useSubmissionStore();

  useEffect(() => {
    if (forms.length > 0) {
      fetchRecentSubmissions(forms);
    }
  }, [forms]);

  const formatDate = (val: string) =>
    new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(val));

  const formName = (formId: string | null) => forms.find((f) => f.id === formId)?.name ?? 'Unknown form';

  return (
    <>
      <PageHeader title="Dashboard" description="Quick visibility into forms and submission activity." />

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Total Forms" value={totalForms} icon={FileText} />
        <StatCard label="Total Submissions" value={totalSubmissions} icon={Inbox} />
      </div>

      <DataTable
        label="Recent submissions"
        header={
          <CardHeader>
            <CardTitle>Recent submissions</CardTitle>
          </CardHeader>
        }
        columns={[{ label: 'Form' }, { label: 'Preview' }, { label: 'Received' }]}
        loading={isRecentLoading && 'Loading…'}
        empty="No submissions yet."
      >
        {recentSubmissions.map((submission) => {
          const to = `/forms/${submission.formId}/submissions/${submission.id}`;
          return (
            <LinkedRow key={submission.id} to={to}>
              <TableCell className="font-medium">{formName(submission.formId)}</TableCell>
              <TableCell className="min-w-64 whitespace-normal wrap-anywhere">{submission.preview}</TableCell>
              <TableCell className="text-muted-foreground">
                <RowLink>{formatDate(submission.createdAt)}</RowLink>
              </TableCell>
            </LinkedRow>
          );
        })}
      </DataTable>
    </>
  );
}
