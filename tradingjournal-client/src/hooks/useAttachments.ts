import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tradesApi } from "../api/trades";
import type { AttachmentSlot } from "../types";

export function useUploadAttachment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, slot, file }: { id: string; slot: AttachmentSlot; file: File }) =>
      tradesApi.uploadAttachment(id, slot, file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["trades"] });
    },
  });
}

export function useDeleteAttachment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, slot }: { id: string; slot: AttachmentSlot }) =>
      tradesApi.deleteAttachment(id, slot),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["trades"] });
    },
  });
}
