import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bulkUpdateStatus, createCase, deleteCases, listCases, resetDemoData, updateCase } from '@/api/casesApi';
import type { CaseInput, CaseStatus } from '@/api/types';
import { useNotify } from '@/context/NotificationContext';

export const CASES_KEY = ['cases'] as const;

const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong');

export function useCases() {
  return useQuery({ queryKey: CASES_KEY, queryFn: listCases });
}

export function useCreateCase() {
  const client = useQueryClient();
  const notify = useNotify();
  return useMutation({
    mutationFn: (input: CaseInput) => createCase(input),
    onSuccess: (created) => {
      void client.invalidateQueries({ queryKey: CASES_KEY });
      notify(`Case ${created.id} created`);
    },
    onError: (error) => notify(messageOf(error), 'error'),
  });
}

export function useUpdateCase() {
  const client = useQueryClient();
  const notify = useNotify();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<CaseInput> }) => updateCase(id, patch),
    onSuccess: (updated) => {
      void client.invalidateQueries({ queryKey: CASES_KEY });
      notify(`Case ${updated.id} saved`);
    },
    onError: (error) => notify(messageOf(error), 'error'),
  });
}

export function useBulkStatus() {
  const client = useQueryClient();
  const notify = useNotify();
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: CaseStatus }) => bulkUpdateStatus(ids, status),
    onSuccess: (count) => {
      void client.invalidateQueries({ queryKey: CASES_KEY });
      notify(`${count} ${count === 1 ? 'case' : 'cases'} updated`);
    },
    onError: (error) => notify(messageOf(error), 'error'),
  });
}

export function useDeleteCases() {
  const client = useQueryClient();
  const notify = useNotify();
  return useMutation({
    mutationFn: (ids: string[]) => deleteCases(ids),
    onSuccess: (count) => {
      void client.invalidateQueries({ queryKey: CASES_KEY });
      notify(`${count} ${count === 1 ? 'case' : 'cases'} deleted`);
    },
    onError: (error) => notify(messageOf(error), 'error'),
  });
}

export function useResetDemoData() {
  const client = useQueryClient();
  const notify = useNotify();
  return useMutation({
    mutationFn: resetDemoData,
    onSuccess: (count) => {
      void client.invalidateQueries({ queryKey: CASES_KEY });
      notify(`Demo data reset (${count} cases)`);
    },
    onError: (error) => notify(messageOf(error), 'error'),
  });
}
