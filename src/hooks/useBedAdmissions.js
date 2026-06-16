import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const BED_ADMISSIONS_URL = '/bed-admissions';

export const bedAdmissionKeys = {
  all: ['bed-admissions'],
  detail: (id) => [...bedAdmissionKeys.all, 'detail', id],
  hospital: (hospitalId) => [...bedAdmissionKeys.all, 'hospital', hospitalId],
  patient: (patientId) => [...bedAdmissionKeys.all, 'patient', patientId]
};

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
