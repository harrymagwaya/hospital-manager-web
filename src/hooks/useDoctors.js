import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const DOCTORS_URL = '/doctors';

export const doctorKeys = {
  all: ['doctors'],
  lists: () => [...doctorKeys.all, 'list'],
  list: (params) => [...doctorKeys.lists(), params],
  detail: (userId) => [...doctorKeys.all, 'detail', userId],
  hospital: (hospitalId) => [...doctorKeys.all, 'hospital', hospitalId],
  access: (doctorId, hospitalId) => [...doctorKeys.all, 'access', doctorId, hospitalId]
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
 * GET /doctors
 */
export function useDoctors(params = {}) {
  const { page = 0, size = 10, sort = 'createdAt,asc' } = params;

  const queryParams = {
    page,
    size,
    sort
  };

  const query = useQuery({
    queryKey: doctorKeys.list(queryParams),
    queryFn: async () => {
      const response = await api.get(DOCTORS_URL, {
        params: queryParams
      });

      return response.data;
    },
    keepPreviousData: true
  });

  return {
    ...query,
    doctors: getItemsFromPayload(query.data),
    totalElements: getTotalElements(query.data),
    mutate: query.refetch
  };
}

/**
 * GET /doctors/{userId}
 */
export function useDoctor(userId) {
  return useQuery({
    queryKey: doctorKeys.detail(userId),
    queryFn: async () => {
      const response = await api.get(`${DOCTORS_URL}/${userId}`);
      return response.data;
    },
    enabled: Boolean(userId)
  });
}

/**
 * PATCH /doctors/{userId}
 */
export function useUpdateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, payload, actorId }) => {
      const response = await api.patch(`${DOCTORS_URL}/${userId}`, payload, {
        headers: {
          'X-Actor-Id': actorId
        }
      });

      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.all });

      if (variables?.userId) {
        queryClient.invalidateQueries({
          queryKey: doctorKeys.detail(variables.userId)
        });
      }
    }
  });
}

/**
 * POST /doctors/link/user/{userId}/hospital/{hospitalId}
 */
export function useLinkDoctorToHospital() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, hospitalId }) => {
      await api.post(`${DOCTORS_URL}/link/user/${userId}/hospital/${hospitalId}`);
      return { userId, hospitalId };
    },
    onSuccess: ({ userId, hospitalId }) => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.all });

      queryClient.invalidateQueries({
        queryKey: doctorKeys.detail(userId)
      });

      queryClient.invalidateQueries({
        queryKey: doctorKeys.hospital(hospitalId)
      });
    }
  });
}

/**
 * DELETE /doctors/{doctorId}/hospital/{hospitalId}
 */
export function useUnlinkDoctorFromHospital() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ doctorId, hospitalId }) => {
      await api.delete(`${DOCTORS_URL}/${doctorId}/hospital/${hospitalId}`);
      return { doctorId, hospitalId };
    },
    onSuccess: ({ doctorId, hospitalId }) => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.all });

      queryClient.invalidateQueries({
        queryKey: doctorKeys.detail(doctorId)
      });

      queryClient.invalidateQueries({
        queryKey: doctorKeys.hospital(hospitalId)
      });

      queryClient.invalidateQueries({
        queryKey: doctorKeys.access(doctorId, hospitalId)
      });
    }
  });
}

/**
 * DELETE /doctors/{userId}
 */
export function useDeleteDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId) => {
      await api.delete(`${DOCTORS_URL}/${userId}`);
      return userId;
    },
    onSuccess: (userId) => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.all });

      queryClient.removeQueries({
        queryKey: doctorKeys.detail(userId)
      });
    }
  });
}

/**
 * GET /doctors/hospital/{hospitalId}
 */
export function useDoctorsByHospital(hospitalId) {
  return useQuery({
    queryKey: doctorKeys.hospital(hospitalId),
    queryFn: async () => {
      const response = await api.get(`${DOCTORS_URL}/hospital/${hospitalId}`);
      return response.data;
    },
    enabled: Boolean(hospitalId)
  });
}

/**
 * GET /doctors/{doctorId}/hospital/{hospitalId}/access
 */
export function useDoctorHospitalAccess(doctorId, hospitalId) {
  return useQuery({
    queryKey: doctorKeys.access(doctorId, hospitalId),
    queryFn: async () => {
      const response = await api.get(`${DOCTORS_URL}/${doctorId}/hospital/${hospitalId}/access`);

      return response.data;
    },
    enabled: Boolean(doctorId && hospitalId)
  });
}
