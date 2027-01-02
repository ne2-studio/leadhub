import { create } from 'zustand';
import { Form, Submission, SubmissionStatus } from '../types';
import { api } from '../api';

interface SubmissionStore {
  formId: string | undefined;
  submissions: Submission[];
  page: number;
  pageSize: number;
  /** `null` mientras no se sabe: cargando o sin respuesta. */
  totalItems: number | null;
  statusFilter: SubmissionStatus | undefined;
  isLoading: boolean;
  error: string | null;

  selectedSubmission: Submission | null;
  isDetailLoading: boolean;
  detailError: string | null;

  recentSubmissions: Submission[];
  isRecentLoading: boolean;

  fetchSubmissions: (formId: string, page?: number, pageSize?: number, status?: SubmissionStatus) => Promise<void>;
  fetchSubmissionDetail: (id: string) => Promise<void>;
  clearSelectedSubmission: () => void;
  fetchRecentSubmissions: (forms: Form[], limit?: number) => Promise<void>;
}

// Número de la última petición de cada tipo: la respuesta o el error de una anterior se descarta.
let lastListRequest = 0;
let lastDetailRequest = 0;

export const useSubmissionStore = create<SubmissionStore>((set) => ({
  formId: undefined,
  submissions: [],
  page: 1,
  pageSize: 50,
  totalItems: null,
  statusFilter: undefined,
  isLoading: false,
  error: null,

  selectedSubmission: null,
  isDetailLoading: false,
  detailError: null,

  recentSubmissions: [],
  isRecentLoading: false,

  fetchSubmissions: async (formId, page = 1, pageSize = 50, status) => {
    const request = ++lastListRequest;
    set((state) => ({
      // Al cambiar de formulario o de filtro, las filas anteriores ya no son las elegidas.
      ...(state.formId !== formId || state.statusFilter !== status
        ? { submissions: [], page: 1, totalItems: null }
        : // Un 0 de antes puede haber dejado de ser cierto: no se da por bueno hasta que responda.
          { totalItems: state.totalItems || null }),
      formId,
      statusFilter: status,
      isLoading: true,
      error: null,
    }));
    try {
      const result = await api.submissions.list(formId, page, pageSize, status);
      if (request !== lastListRequest) return;
      set({
        submissions: result.items,
        page: result.page,
        pageSize: result.pageSize,
        totalItems: result.totalItems,
        isLoading: false,
      });
    } catch (error) {
      if (request !== lastListRequest) return;
      // La página pedida, para reintentar esa misma.
      set({ submissions: [], page, error: (error as Error).message, isLoading: false });
    }
  },

  fetchSubmissionDetail: async (id) => {
    const request = ++lastDetailRequest;
    set({ selectedSubmission: null, isDetailLoading: true, detailError: null });
    try {
      const submission = await api.submissions.get(id);
      if (request !== lastDetailRequest) return;
      set({ selectedSubmission: submission, isDetailLoading: false });
    } catch (error) {
      if (request !== lastDetailRequest) return;
      set({ detailError: (error as Error).message, isDetailLoading: false });
    }
  },

  clearSelectedSubmission: () => {
    lastDetailRequest++;
    set({ selectedSubmission: null, isDetailLoading: false, detailError: null });
  },

  fetchRecentSubmissions: async (forms, limit = 8) => {
    set({ isRecentLoading: true });
    try {
      const perFormResults = await Promise.all(
        forms.map(async (form) => {
          const result = await api.submissions.list(form.id, 1, limit).catch(() => null);
          return result?.items.map((item) => new Submission({ ...item, formId: form.id })) ?? [];
        }),
      );

      const merged = perFormResults
        .flat()
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, limit);

      set({ recentSubmissions: merged, isRecentLoading: false });
    } catch {
      set({ isRecentLoading: false });
    }
  },
}));
