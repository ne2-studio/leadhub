import type { ReactNode } from 'react';
import { Inbox, LayoutDashboard, ListChecks } from 'lucide-react';
import { AppShell, type NavItem } from '@ne2-studio/ui/app-shell';

interface LayoutProps {
  children: ReactNode;
  onLogout: () => void;
}

const NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/forms', label: 'Forms', icon: ListChecks },
];

const THEME_LABELS = { theme: 'Theme', light: 'Light', dark: 'Dark', system: 'System' };

export function Layout({ children, onLogout }: LayoutProps) {
  return (
    <AppShell
      name="LeadHub"
      icon={Inbox}
      nav={NAV}
      logoutLabel="Log out"
      onLogout={onLogout}
      themeLabels={THEME_LABELS}
      headerExtra={<p className="px-2 text-xs text-muted-foreground">v0.1.0</p>}
    >
      {children}
    </AppShell>
  );
}
