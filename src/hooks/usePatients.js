import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const PATIENTS_URL = '/patients';

export const patientKeys = {
  all: ['patients'],
  lists: () => [...patientKeys.all, 'list'],
  list: (params) => [...patientKeys.lists(), params],
  detail: (id) => [...patientKeys.all, 'detail', id]
};

function getItemsFromPayload(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function getTotalElements(payload) {
  if (typeof payload?.totalElements === 'number') return payload.totalElements;
  if (typeof payload?.total === 'number') return payload.total;
  if (Array.isArray(payload)) return payload.length;
  return 0;
}

/**
 * GET /patients
 */
export function usePatients(params = {}) {
  const { page = 0, size = 15, sort = 'createdAt,asc' } = params;

  const queryParams = {
    page,
    size,
    sort
  };

  const query = useQuery({
    queryKey: patientKeys.list(queryParams),
    queryFn: async () => {
      const response = await api.get(PATIENTS_URL, {
        params: queryParams
      });

      return response.data;
    },
    keepPreviousData: true
  });

  return {
    ...query,
    patients: getItemsFromPayload(query.data),
    totalElements: getTotalElements(query.data),
    mutate: query.refetch
  };
}

/**
 * GET /patients/{id}
 */
export function usePatient(id) {
  return useQuery({
    queryKey: patientKeys.detail(id),
    queryFn: async () => {
      const response = await api.get(`${PATIENTS_URL}/${id}`);
      return response.data;
    },
    enabled: Boolean(id)
  });
}

/**
 * PATCH /patients/{id}
 */
export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }) => {
      const response = await api.patch(`${PATIENTS_URL}/${id}`, payload);
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.all });

      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: patientKeys.detail(variables.id)
        });
      }
    }
  });
}

/**
 * DELETE /patients/{id}
 */
export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      await api.delete(`${PATIENTS_URL}/${id}`);
      return id;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.all });

      queryClient.removeQueries({
        queryKey: patientKeys.detail(id)
      });
    }
  });
}
