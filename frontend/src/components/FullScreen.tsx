import type { ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { Button } from '@ne2-studio/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ne2-studio/ui/card';

function FullScreen({ children }: { children: ReactNode }) {
  return <main className="flex min-h-svh items-center justify-center p-4">{children}</main>;
}

export function LoadingScreen({ label }: { label: string }) {
  return (
    <FullScreen>
      <div role="status" className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <LoaderCircle className="size-6 animate-spin text-brand-text" />
        {label}
      </div>
    </FullScreen>
  );
}

interface ErrorScreenProps {
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function ErrorScreen({ title, message, retryLabel, onRetry }: ErrorScreenProps) {
  return (
    <FullScreen>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-4">
          <p role="alert" className="wrap-anywhere text-muted-foreground">{message}</p>
          <Button onClick={onRetry}>{retryLabel}</Button>
        </CardContent>
      </Card>
    </FullScreen>
  );
}
