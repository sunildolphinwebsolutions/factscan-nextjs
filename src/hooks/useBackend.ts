"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api";
import {
  type BackendItem,
  createBackendItem,
  getBackendHealth,
  getBackendItems,
} from "@/services/backend.service";

export function useBackendHealthQuery() {
  return useQuery({
    queryKey: queryKeys.backend.health(),
    queryFn: ({ signal }) => getBackendHealth(signal),
  });
}

export function useBackendItemsQuery() {
  return useQuery({
    queryKey: queryKeys.backend.items(),
    queryFn: ({ signal }) => getBackendItems(signal),
  });
}

export function useCreateBackendItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBackendItem,
    onSuccess: (created) => {
      queryClient.setQueryData<BackendItem[]>(
        queryKeys.backend.items(),
        (prev) => (prev ? [created, ...prev] : [created])
      );
    },
  });
}

