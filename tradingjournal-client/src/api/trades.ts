import { api } from "./axios";
import type { AttachmentSlot, Trade, TradeFilters, TradeUpsertPayload } from "../types";

function buildParams(filters: TradeFilters) {
  const params: Record<string, string> = {};
  if (filters.symbol) params.symbol = filters.symbol;
  if (filters.direction) params.direction = filters.direction;
  if (filters.strategy) params.strategy = filters.strategy;
  if (filters.from) params.from = filters.from;
  if (filters.to) params.to = filters.to;
  if (filters.outcome) params.outcome = filters.outcome;
  if (filters.search) params.search = filters.search;
  return params;
}

export const tradesApi = {
  list: (filters: TradeFilters = {}) =>
    api.get<Trade[]>("/trades", { params: buildParams(filters) }).then((r) => r.data),

  get: (id: string) => api.get<Trade>(`/trades/${id}`).then((r) => r.data),

  create: (payload: TradeUpsertPayload) =>
    api.post<Trade>("/trades", payload).then((r) => r.data),

  update: (id: string, payload: TradeUpsertPayload) =>
    api.put<Trade>(`/trades/${id}`, payload).then((r) => r.data),

  remove: (id: string) => api.delete(`/trades/${id}`).then(() => undefined),

  uploadAttachment: (id: string, slot: AttachmentSlot, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api
      .post<Trade>(`/trades/${id}/attachments/${slot}`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  deleteAttachment: (id: string, slot: AttachmentSlot) =>
    api.delete(`/trades/${id}/attachments/${slot}`).then(() => undefined),

  attachmentUrl: (id: string, slot: AttachmentSlot) =>
    `${api.defaults.baseURL}/trades/${id}/attachments/${slot}`,
};
