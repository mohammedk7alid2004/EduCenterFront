import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { ExcelImportResult } from '@/shared/types';
import type { OurTeamFilters, OurTeamValues } from '../types';
import {
  createOurTeam,
  deleteOurTeams,
  exportOurTeams,
  fetchOurTeamTemplate,
  importOurTeams,
  toggleOurTeamStatus,
  updateOurTeam,
} from './our-team.commands.api';

export function useCreateOurTeam() {
  const client = useQueryClient();
  return useMutation<void, ApiError, OurTeamValues>({
    mutationFn: (values) => createOurTeam(values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}

export function useUpdateOurTeam(id: string) {
  const client = useQueryClient();
  return useMutation<void, ApiError, OurTeamValues>({
    mutationFn: (values) => updateOurTeam(id, values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}

export function useDeleteOurTeams() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string[]>({
    mutationFn: (ids) => deleteOurTeams(ids),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}

export function useToggleOurTeamStatus() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => toggleOurTeamStatus(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}

export function useOurTeamsExport() {
  return useMutation<Blob, ApiError, OurTeamFilters>({
    mutationFn: (filters) => exportOurTeams(filters),
  });
}

export function useOurTeamTemplate() {
  return useMutation<Blob, ApiError, void>({
    mutationFn: () => fetchOurTeamTemplate(),
  });
}

export function useImportOurTeams() {
  const client = useQueryClient();
  return useMutation<ExcelImportResult, ApiError, File>({
    mutationFn: (file) => importOurTeams(file),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}
