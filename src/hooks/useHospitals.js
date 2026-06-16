import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const HOSPITALS_URL = '/hospitals';

export const hospitalKeys = {
  all: ['hospitals'],
  lists: () => [...hospitalKeys.all, 'list'],
  list: (params) => [...hospitalKeys.lists(), params],
  detail: (id) => [...hospitalKeys.all, 'detail', id],
  discovery: (params) => [...hospitalKeys.all, 'discovery', params],
  patients: (hospitalId) => [...hospitalKeys.all, 'patients', hospitalId],
  bedOccupancy: (hospitalId) => [...hospitalKeys.all, 'bed-occupancy', hospitalId]
};

/**
 * POST /hospitals
 */
export function useCreateHospital() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const response = await api.post(HOSPITALS_URL, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hospitalKeys.all });
    }
  });
}

/**
 * PATCH /hospitals/{id}
 */
export function useUpdateHospital() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }) => {
      const response = await api.patch(`${HOSPITALS_URL}/${id}`, payload);
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: hospitalKeys.all });

      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: hospitalKeys.detail(variables.id)
        });
      }
    }
  });
}

/**
 * GET /hospitals/{id}
 */
export function useHospital(id) {
  return useQuery({
    queryKey: hospitalKeys.detail(id),
    queryFn: async () => {
      const response = await api.get(`${HOSPITALS_URL}/${id}`);
      return response.data;
    },
    enabled: Boolean(id)
  });
}

/**
 * DELETE /hospitals/{id}
 */
export function useDeleteHospital() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      await api.delete(`${HOSPITALS_URL}/${id}`);
      return id;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: hospitalKeys.all });

      queryClient.removeQueries({
        queryKey: hospitalKeys.detail(id)
      });
    }
  });
}

/**
 * GET /hospitals
 */
export function useHospitals(params = {}) {
  const { page = 0, size = 10, sort = 'name,asc' } = params;

  const queryParams = {
    page,
    size,
    sort
  };

  return useQuery({
    queryKey: hospitalKeys.list(queryParams),
    queryFn: async () => {
      const response = await api.get(HOSPITALS_URL, {
        params: queryParams
      });

      return response.data;
    },
    keepPreviousData: true
  });
}

/**
 * GET /hospitals/discovery?type={type}&lat={lat}&lng={lng}
 */
export function useDiscoverHospitals(params = {}) {
  const { type, lat, lng } = params;

  const queryParams = {
    type,
    lat,
    lng
  };

  return useQuery({
    queryKey: hospitalKeys.discovery(queryParams),
    queryFn: async () => {
      const response = await api.get(`${HOSPITALS_URL}/discovery`, {
        params: queryParams
      });

      return response.data;
    },
    enabled: Boolean(type && lat !== undefined && lng !== undefined)
  });
}

/**
 * GET /hospitals/{hospitalId}/patients
 */
export function useHospitalPatients(hospitalId) {
  return useQuery({
    queryKey: hospitalKeys.patients(hospitalId),
    queryFn: async () => {
      const response = await api.get(`${HOSPITALS_URL}/${hospitalId}/patients`);
      return response.data;
    },
    enabled: Boolean(hospitalId)
  });
}

/**
 * GET /hospitals/{hospitalId}/beds/occupancy
 */
export function useHospitalBedOccupancy(hospitalId) {
  return useQuery({
    queryKey: hospitalKeys.bedOccupancy(hospitalId),
    queryFn: async () => {
      const response = await api.get(`${HOSPITALS_URL}/${hospitalId}/beds/occupancy`);

      return response.data;
    },
    enabled: Boolean(hospitalId)
  });
}

/**
 * DELETE /hospitals/{hospitalId}/beds/{bedId}/remove
 */
export function useRemoveHospitalBed() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ hospitalId, bedId }) => {
      await api.delete(`${HOSPITALS_URL}/${hospitalId}/beds/${bedId}/remove`);

      return {
        hospitalId,
        bedId
      };
    },
    onSuccess: ({ hospitalId }) => {
      queryClient.invalidateQueries({ queryKey: hospitalKeys.all });

      queryClient.invalidateQueries({
        queryKey: hospitalKeys.detail(hospitalId)
      });

      queryClient.invalidateQueries({
        queryKey: hospitalKeys.bedOccupancy(hospitalId)
      });
    }
  });
}
