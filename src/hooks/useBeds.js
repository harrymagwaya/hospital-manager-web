import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const BEDS_URL = '/beds';

export const bedKeys = {
  all: ['beds'],
  lists: () => [...bedKeys.all, 'list'],
  hospital: (hospitalId, params) => [...bedKeys.lists(), 'hospital', hospitalId, params],
  hospitalType: (hospitalId, type, params) => [...bedKeys.lists(), 'hospital', hospitalId, 'type', type, params],
  availableHospitals: (type) => [...bedKeys.all, 'available-hospitals', type],
  count: (hospitalId, type) => [...bedKeys.all, 'count', hospitalId, type],
  number: (bedId) => [...bedKeys.all, 'number', bedId],
  detail: (hospitalId, bedId) => [...bedKeys.all, 'detail', hospitalId, bedId]
};

/**
 * POST /beds/hospital/{hospitalId}
 */
export function useCreateBeds() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ hospitalId, payload }) => {
      const response = await api.post(`${BEDS_URL}/hospital/${hospitalId}`, payload);
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: bedKeys.all });

      if (variables?.hospitalId) {
        queryClient.invalidateQueries({
          queryKey: [...bedKeys.lists(), 'hospital', variables.hospitalId]
        });
      }
    }
  });
}

/**
 * GET /beds/hospital/{hospitalId}
 */
export function useBedsByHospital(hospitalId, params = {}) {
  const { page = 0, size = 20, sort } = params;

  const queryParams = {
    page,
    size,
    ...(sort ? { sort } : {})
  };

  return useQuery({
    queryKey: bedKeys.hospital(hospitalId, queryParams),
    queryFn: async () => {
      const response = await api.get(`${BEDS_URL}/hospital/${hospitalId}`, {
        params: queryParams
      });

      return response.data;
    },
    enabled: Boolean(hospitalId),
    keepPreviousData: true
  });
}

/**
 * GET /beds/hospital/{hospitalId}/type?type={type}
 */
export function useBedsByHospitalAndType(hospitalId, type, params = {}) {
  const { page = 0, size = 20, sort } = params;

  const queryParams = {
    type,
    page,
    size,
    ...(sort ? { sort } : {})
  };

  return useQuery({
    queryKey: bedKeys.hospitalType(hospitalId, type, queryParams),
    queryFn: async () => {
      const response = await api.get(`${BEDS_URL}/hospital/${hospitalId}/type`, {
        params: queryParams
      });

      return response.data;
    },
    enabled: Boolean(hospitalId && type),
    keepPreviousData: true
  });
}

/**
 * GET /beds/available?type={type}
 */
export function useHospitalsWithAvailableCapacity(type) {
  return useQuery({
    queryKey: bedKeys.availableHospitals(type),
    queryFn: async () => {
      const response = await api.get(`${BEDS_URL}/available`, {
        params: {
          type
        }
      });

      return response.data;
    },
    enabled: Boolean(type)
  });
}

/**
 * GET /beds/hospital/{hospitalId}/count?type={type}
 */
export function useAvailableBedCount(hospitalId, type) {
  return useQuery({
    queryKey: bedKeys.count(hospitalId, type),
    queryFn: async () => {
      const response = await api.get(`${BEDS_URL}/hospital/${hospitalId}/count`, {
        params: {
          type
        }
      });

      return response.data;
    },
    enabled: Boolean(hospitalId && type)
  });
}

/**
 * GET /beds/{bedId}/number
 */
export function useBedNumber(bedId) {
  return useQuery({
    queryKey: bedKeys.number(bedId),
    queryFn: async () => {
      const response = await api.get(`${BEDS_URL}/${bedId}/number`);
      return response.data;
    },
    enabled: Boolean(bedId)
  });
}

/**
 * GET /beds/hospital/{hospitalId}/bed/{bedId}
 */
export function useBed(hospitalId, bedId) {
  return useQuery({
    queryKey: bedKeys.detail(hospitalId, bedId),
    queryFn: async () => {
      const response = await api.get(`${BEDS_URL}/hospital/${hospitalId}/bed/${bedId}`);
      return response.data;
    },
    enabled: Boolean(hospitalId && bedId)
  });
}

/**
 * PATCH /beds/hospital/{hospitalId}/bed/{bedId}
 */
export function useUpdateHospitalBed() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ hospitalId, bedId, payload, actorId }) => {
      const response = await api.patch(`${BEDS_URL}/hospital/${hospitalId}/bed/${bedId}`, payload, {
        headers: {
          'X-Actor-Id': actorId
        }
      });

      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: bedKeys.all });

      if (variables?.hospitalId) {
        queryClient.invalidateQueries({
          queryKey: [...bedKeys.lists(), 'hospital', variables.hospitalId]
        });
      }

      if (variables?.hospitalId && variables?.bedId) {
        queryClient.invalidateQueries({
          queryKey: bedKeys.detail(variables.hospitalId, variables.bedId)
        });

        queryClient.invalidateQueries({
          queryKey: bedKeys.number(variables.bedId)
        });
      }
    }
  });
}
