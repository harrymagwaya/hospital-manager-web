// src/hooks/useEmergencyAlerts.js

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const ALERTS_URL = '/alerts';

export const emergencyAlertKeys = {
  all: ['emergency-alerts'],
  lists: () => [...emergencyAlertKeys.all, 'list'],
  list: (params) => [...emergencyAlertKeys.lists(), params],
  detail: (alertId) => [...emergencyAlertKeys.all, 'detail', alertId],
  patient: (patientId) => [...emergencyAlertKeys.all, 'patient', patientId],
  hospital: (hospitalId) => [...emergencyAlertKeys.all, 'hospital', hospitalId],
  status: (status) => [...emergencyAlertKeys.all, 'status', status]
};

/**
 * POST /alerts/search
 */
export function useSearchHospitals() {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await api.post(`${ALERTS_URL}/search`, payload);
      return response.data;
    }
  });
}

/**
 * POST /alerts/book
 */
export function useBookSelectedHospital() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const response = await api.post(`${ALERTS_URL}/book`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: emergencyAlertKeys.all });
    }
  });
}

/**
 * GET /alerts
 */
export function useAlerts(params = {}) {
  const { page = 0, size = 20, sort = 'createdAt,desc' } = params;

  return useQuery({
    queryKey: emergencyAlertKeys.list({ page, size, sort }),
    queryFn: async () => {
      const response = await api.get(ALERTS_URL, {
        params: {
          page,
          size,
          sort
        }
      });

      return response.data;
    },
    keepPreviousData: true
  });
}

/**
 * GET /alerts/{alertId}
 */
export function useAlert(alertId) {
  return useQuery({
    queryKey: emergencyAlertKeys.detail(alertId),
    queryFn: async () => {
      const response = await api.get(`${ALERTS_URL}/${alertId}`);
      return response.data;
    },
    enabled: Boolean(alertId)
  });
}

/**
 * GET /alerts/patient/{patientId}
 */
export function useAlertsByPatient(patientId) {
  return useQuery({
    queryKey: emergencyAlertKeys.patient(patientId),
    queryFn: async () => {
      const response = await api.get(`${ALERTS_URL}/patient/${patientId}`);
      return response.data;
    },
    enabled: Boolean(patientId)
  });
}

/**
 * GET /alerts/hospital/{hospitalId}
 */
export function useAlertsByHospital(hospitalId) {
  return useQuery({
    queryKey: emergencyAlertKeys.hospital(hospitalId),
    queryFn: async () => {
      const response = await api.get(`${ALERTS_URL}/hospital/${hospitalId}`);
      return response.data;
    },
    enabled: Boolean(hospitalId)
  });
}

/**
 * GET /alerts/status/{status}
 */
export function useAlertsByStatus(status) {
  return useQuery({
    queryKey: emergencyAlertKeys.status(status),
    queryFn: async () => {
      const response = await api.get(`${ALERTS_URL}/status/${status}`);
      return response.data;
    },
    enabled: Boolean(status)
  });
}

/**
 * PATCH /alerts/{alertId}/arrive
 */
export function useMarkAlertAsArrived() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ alertId, actorId }) => {
      const response = await api.patch(
        `${ALERTS_URL}/${alertId}/arrive`,
        {},
        {
          headers: {
            'X-Actor-Id': actorId
          }
        }
      );

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: emergencyAlertKeys.all });
    }
  });
}

/**
 * PATCH /alerts/{alertId}/check-in
 */
export function useCheckInToBed() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ alertId, actorId }) => {
      const response = await api.patch(
        `${ALERTS_URL}/${alertId}/check-in`,
        {},
        {
          headers: {
            'X-Actor-Id': actorId
          }
        }
      );

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: emergencyAlertKeys.all });
    }
  });
}

/**
 * PATCH /alerts/{alertId}/cancel
 */
export function useCancelAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (alertId) => {
      const response = await api.patch(`${ALERTS_URL}/${alertId}/cancel`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: emergencyAlertKeys.all });
    }
  });
}

/**
 * DELETE /alerts/{alertId}
 */
export function useDeleteAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (alertId) => {
      await api.delete(`${ALERTS_URL}/${alertId}`);
      return alertId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: emergencyAlertKeys.all });
    }
  });
}
