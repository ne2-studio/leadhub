import { useRef, type ReactNode } from 'react';
import { Button } from '@ne2-studio/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@ne2-studio/ui/dialog';
import { Table, TableBody, TableCell, TableRow } from '@ne2-studio/ui/table';
import { Submission } from '../types';
import { SubmissionStatusBadge } from './SubmissionStatusBadge';

interface SubmissionDetailProps {
  submission: Submission | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onClose: () => void;
}

const REASON_LABEL: Record<string, string> = {
  honeypot_filled: 'Honeypot field was filled',
  message_contains_url: 'Message contains a URL',
  suspicious_keyword: 'Message contains a suspicious keyword',
  suspicious_name_pattern: 'Name looks machine-generated',
  bot_company: 'Company is "google" (known bot signature)',
  message_too_long: 'Message is excessively long',
  classifier_spam: 'Jev: likely spam',
  classifier_suspected_spam: 'Jev: possibly spam',
  classifier_unavailable: 'Not classified (Jev unavailable)',
  marked_by_admin: 'Status set by hand by an admin',
};

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 wrap-anywhere">{children}</dd>
    </>
  );
}

export function SubmissionDetail({ submission, isLoading, error, onRetry, onClose }: SubmissionDetailProps) {
  const formatDate = (val: string) =>
    new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'medium' }).format(new Date(val));

  const payload = Object.entries(submission?.payload ?? {});

  const dialogRef = useRef<HTMLDivElement>(null);
  const retry = () => {
    // El botón desaparece al reintentar y se llevaría el foco fuera del diálogo.
    dialogRef.current?.focus();
    onRetry();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} disablePointerDismissal>
      <DialogContent ref={dialogRef} className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Submission</DialogTitle>
        </DialogHeader>

        {error !== null ? (
          <>
            <div role="alert">
              <p className="font-medium">This submission could not be loaded.</p>
              <p className="wrap-anywhere text-muted-foreground">{error}</p>
            </div>
            <DialogFooter>
              <Button onClick={retry}>Retry</Button>
            </DialogFooter>
          </>
        ) : isLoading || !submission ? (
          <p role="status" className="text-muted-foreground">Loading…</p>
        ) : (
          <div className="flex min-w-0 flex-col gap-5">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
              <Fact label="Status">
                <SubmissionStatusBadge status={submission.status} />
              </Fact>
              <Fact label="Spam score">
                <span className="tabular-nums">{submission.spamScore}</span>
              </Fact>
              <Fact label="Received">{formatDate(submission.createdAt)}</Fact>
              <Fact label="IP address">
                <span className="font-mono text-xs">{submission.ipAddress ?? '—'}</span>
              </Fact>
              <Fact label="User agent">{submission.userAgent ?? '—'}</Fact>
            </dl>

            {submission.spamReasons.length > 0 && (
              <section className="flex flex-col gap-2">
                <h3 className="font-medium">Reasons</h3>
                <ul className="flex list-inside list-disc flex-col gap-1">
                  {submission.spamReasons.map((reason) => (
                    <li key={reason}>{REASON_LABEL[reason] ?? reason}</li>
                  ))}
                </ul>
              </section>
            )}

            <section className="flex flex-col gap-2">
              <h3 className="font-medium">Payload</h3>
              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableBody>
                    {payload.map(([key, value]) => (
                      <TableRow key={key}>
                        <TableCell className="w-1/3 align-top font-medium whitespace-normal wrap-anywhere">{key}</TableCell>
                        <TableCell className="align-top whitespace-normal wrap-anywhere">
                          {typeof value === 'object' ? JSON.stringify(value) : String(value ?? '')}
                        </TableCell>
                      </TableRow>
                    ))}
                    {payload.length === 0 && (
                      <TableRow>
                        <TableCell className="text-muted-foreground">No fields submitted.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
