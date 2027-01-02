import { useEffect, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
import { ErrorScreen, LoadingScreen } from '@ne2-studio/ui/full-screen';
import { useFormStore } from './store/useFormStore';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Forms } from './components/Forms';
import { Submissions } from './components/Submissions';
import { setAccessToken } from './api';

export default function App() {
  const auth = useAuth();
  const { forms, fetchData, isLoading, error } = useFormStore();

  useEffect(() => {
    setAccessToken(auth.user?.access_token);
  }, [auth.user]);

  useEffect(() => {
    const isCallback = window.location.pathname === '/callback';
    if (!auth.isLoading && !auth.isAuthenticated && !isCallback) {
      auth.signinRedirect();
    }
  }, [auth.isLoading, auth.isAuthenticated]);

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchData();
    }
  }, [auth.isAuthenticated]);

  const totalForms = useMemo(() => forms.length, [forms]);
  const totalSubmissions = useMemo(() => forms.reduce((sum, f) => sum + f.submissionCount, 0), [forms]);

  const handleLogout = async () => {
    await auth.signoutRedirect();
  };

  if (auth.isLoading || !auth.isAuthenticated) {
    return <LoadingScreen label="Loading..." />;
  }

  if (isLoading) {
    return <LoadingScreen label="Loading data..." />;
  }

  if (error) {
    return <ErrorScreen title="Connection error" message={error} retryLabel="Retry" onRetry={fetchData} />;
  }

  return (
    <BrowserRouter>
      <Layout onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Dashboard forms={forms} totalForms={totalForms} totalSubmissions={totalSubmissions} />} />
          <Route path="/forms" element={<Forms />} />
          <Route path="/forms/:formId/submissions" element={<Submissions forms={forms} />} />
          <Route path="/forms/:formId/submissions/:submissionId" element={<Submissions forms={forms} />} />
          <Route path="/callback" element={null} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
