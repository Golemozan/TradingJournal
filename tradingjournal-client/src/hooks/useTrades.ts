import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { tradesApi } from "../api/trades";
import type { TradeFilters, TradeUpsertPayload } from "../types";

export function useTradesList(filters: TradeFilters) {
  return useQuery({
    queryKey: ["trades", "list", filters],
    queryFn: () => tradesApi.list(filters),
  });
}

export function useTrade(id: string | null) {
  return useQuery({
    queryKey: ["trades", "detail", id],
    queryFn: () => tradesApi.get(id as string),
    enabled: !!id,
  });
}

export function useCreateTrade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: TradeUpsertPayload) => tradesApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["trades"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useUpdateTrade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TradeUpsertPayload }) =>
      tradesApi.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["trades"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useDeleteTrade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tradesApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["trades"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
