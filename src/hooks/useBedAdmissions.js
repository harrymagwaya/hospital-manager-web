import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const BED_ADMISSIONS_URL = '/bed-admissions';

export const bedAdmissionKeys = {
  all: ['bed-admissions'],
  lists: () => [...bedAdmissionKeys.all, 'list'],
  list: (params) => [...bedAdmissionKeys.lists(), params],
  detail: (id) => [...bedAdmissionKeys.all, 'detail', id],
  hospital: (hospitalId, params) => [...bedAdmissionKeys.all, 'hospital', hospitalId, params],
  patient: (patientId, params) => [...bedAdmissionKeys.all, 'patient', patientId, params]
};

/**
 * GET /bed-admissions/{id}
 */
export function useBedAdmission(id) {
  return useQuery({
    queryKey: bedAdmissionKeys.detail(id),
    queryFn: async () => {
      const response = await api.get(`${BED_ADMISSIONS_URL}/${id}`);
      return response.data;
    },
    enabled: Boolean(id)
  });
}

/**
 * GET /bed-admissions/hospital/{hospitalId}
 */
export function useBedAdmissionsByHospital(hospitalId, params = {}) {
  const { page = 0, size = 100, sort = 'reservedAt,desc' } = params;

  const queryParams = {
    page,
    size,
    sort
  };

  return useQuery({
    queryKey: bedAdmissionKeys.hospital(hospitalId, queryParams),
    queryFn: async () => {
      const response = await api.get(`${BED_ADMISSIONS_URL}/hospital/${hospitalId}`, {
        params: queryParams
      });
      return response.data;
    },
    enabled: Boolean(hospitalId),
    keepPreviousData: true
  });
}

/**
 * GET /bed-admissions/patient/{patientId}
 */
export function useBedAdmissionsByPatient(patientId, params = {}) {
  const { page = 0, size = 100, sort = 'reservedAt,desc' } = params;

  const queryParams = {
    page,
    size,
    sort
  };

  return useQuery({
    queryKey: bedAdmissionKeys.patient(patientId, queryParams),
    queryFn: async () => {
      const response = await api.get(`${BED_ADMISSIONS_URL}/patient/${patientId}`, {
        params: queryParams
      });
      return response.data;
    },
    enabled: Boolean(patientId),
    keepPreviousData: true
  });
}

/**
 * POST /bed-admissions/reserve?hospitalId={hospitalId}&type={type}&patientId={patientId}
 */
export function useReserveBedAdmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ hospitalId, type, patientId }) => {
      const response = await api.post(`${BED_ADMISSIONS_URL}/reserve`, null, {
        params: {
          hospitalId,
          type,
          patientId
        }
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bedAdmissionKeys.all });
    }
  });
}

/**
 * PATCH /bed-admissions/{id}/arrive
 */
export function useMarkBedAdmissionArrived() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      const response = await api.patch(`${BED_ADMISSIONS_URL}/${id}/arrive`);
      return response.data;
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: bedAdmissionKeys.all });

      if (id) {
        queryClient.invalidateQueries({
          queryKey: bedAdmissionKeys.detail(id)
        });
      }
    }
  });
}

/**
 * PATCH /bed-admissions/{id}/admit
 */
export function useConfirmBedAdmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      const response = await api.patch(`${BED_ADMISSIONS_URL}/${id}/admit`);
      return response.data;
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: bedAdmissionKeys.all });

      if (id) {
        queryClient.invalidateQueries({
          queryKey: bedAdmissionKeys.detail(id)
        });
      }
    }
  });
}

/**
 * PATCH /bed-admissions/{id}/discharge
 */
export function useDischargeBedAdmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      const response = await api.patch(`${BED_ADMISSIONS_URL}/${id}/discharge`);
      return response.data;
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: bedAdmissionKeys.all });

      if (id) {
        queryClient.invalidateQueries({
          queryKey: bedAdmissionKeys.detail(id)
        });
      }
    }
  });
}
