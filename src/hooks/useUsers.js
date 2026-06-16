import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const USERS_URL = '/users';

export const userKeys = {
  all: ['users'],
  lists: () => [...userKeys.all, 'list'],
  list: (params) => [...userKeys.lists(), params],
  detail: (id) => [...userKeys.all, 'detail', id],
  status: (status) => [...userKeys.all, 'status', status]
};

/**
 * GET /users?status={status}
 */
export function useUsers(params = {}) {
  const { status, page = 0, size = 20, sort = 'createdAt,desc' } = params;

  const queryParams = {
    page,
    size,
    sort,
    ...(status ? { status } : {})
  };

  return useQuery({
    queryKey: userKeys.list(queryParams),
    queryFn: async () => {
      const response = await api.get(USERS_URL, {
        params: queryParams
      });

      return response.data;
    },
    keepPreviousData: true
  });
}

/**
 * GET /users/{id}
 */
export function useUser(id) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: async () => {
      const response = await api.get(`${USERS_URL}/${id}`);
      return response.data;
    },
    enabled: Boolean(id)
  });
}

/**
 * POST /users/staff/onboard
 */
export function useOnboardStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const response = await api.post(`${USERS_URL}/staff/onboard`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    }
  });
}

/**
 * POST /users/register
 */
export function useRegisterPatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const response = await api.post(`${USERS_URL}/register`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    }
  });
}

/**
 * PATCH /users/{id}
 */
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }) => {
      const response = await api.patch(`${USERS_URL}/${id}`, payload);
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });

      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: userKeys.detail(variables.id)
        });
      }
    }
  });
}

/**
 * DELETE /users/{id}
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      await api.delete(`${USERS_URL}/${id}`);
      return id;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });

      queryClient.removeQueries({
        queryKey: userKeys.detail(id)
      });
    }
  });
}
