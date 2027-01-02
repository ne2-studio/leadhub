import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Inbox, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@ne2-studio/ui/button';
import { Card } from '@ne2-studio/ui/card';
import { ConfirmDialog } from '@ne2-studio/ui/confirm-dialog';
import { PageHeader } from '@ne2-studio/ui/page-header';
import { RowActions } from '@ne2-studio/ui/row-actions';
import { StatusBadge } from '@ne2-studio/ui/status-badge';
import { TableCell, TableRow } from '@ne2-studio/ui/table';
import { useFormStore } from '../store/useFormStore';
import { Form } from '../types';
import { DataTable } from './DataTable';
import { FormEditor } from './FormEditor';

export function Forms() {
  const { forms, deleteForm } = useFormStore();
  const navigate = useNavigate();
  const [editingForm, setEditingForm] = useState<Form | 'new' | null>(null);
  const [deletingForm, setDeletingForm] = useState<Form | null>(null);

  const formatDate = (val: string | null) =>
    val ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(val)) : '—';

  return (
    <>
      <PageHeader
        title="Forms"
        description="Create and manage the forms your websites submit to."
        actions={
          <Button onClick={() => setEditingForm('new')}>
            <Plus data-icon="inline-start" /> New form
          </Button>
        }
      />

      <Card className="py-0">
        <DataTable
          columns={[
            { label: 'Name' },
            { label: 'Slug' },
            { label: 'Notifications' },
            { label: 'Submissions', className: 'text-right' },
            { label: 'Last submission' },
            { label: 'Actions', hidden: true },
          ]}
          emptyMessage="No forms yet. Create one to start receiving submissions."
        >
          {forms.map((form) => (
            <TableRow key={form.id}>
              <TableCell className="min-w-40 font-medium whitespace-normal wrap-anywhere">{form.name}</TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">{form.slug}</TableCell>
              <TableCell>
                <StatusBadge tone={form.notificationsEnabled ? 'positive' : 'neutral'}>
                  {form.notificationsEnabled ? 'Enabled' : 'Disabled'}
                </StatusBadge>
              </TableCell>
              <TableCell className="text-right tabular-nums">{form.submissionCount}</TableCell>
              <TableCell className="text-muted-foreground">{formatDate(form.lastSubmissionAt)}</TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${form.name}`}
                  actions={[
                    {
                      label: 'View submissions',
                      icon: Inbox,
                      onSelect: () => navigate(`/forms/${form.id}/submissions`),
                    },
                    { label: 'Edit form', icon: Pencil, onSelect: () => setEditingForm(form) },
                    { label: 'Delete form', icon: Trash2, destructive: true, onSelect: () => setDeletingForm(form) },
                  ]}
                />
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
      </Card>

      {editingForm !== null && (
        <FormEditor form={editingForm === 'new' ? null : editingForm} onClose={() => setEditingForm(null)} />
      )}

      {deletingForm !== null && (
        <ConfirmDialog
          open
          onClose={() => setDeletingForm(null)}
          title={`Delete "${deletingForm.name}"?`}
          description="Its submissions will be deleted too."
          confirmLabel="Delete form"
          cancelLabel="Cancel"
          onConfirm={() => deleteForm(deletingForm.id)}
        />
      )}
    </>
  );
}
