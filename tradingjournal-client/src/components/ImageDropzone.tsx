import { useRef, useState, type DragEvent } from "react";
import { ImageOff, Trash2, Upload } from "lucide-react";
import { IconButton, Spinner } from "./ui";

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 8 * 1024 * 1024;

export default function ImageDropzone({
  label,
  imageUrl,
  onUpload,
  onRemove,
  uploading = false,
  onInvalidFile,
}: {
  label: string;
  imageUrl: string | null;
  onUpload: (file: File) => void;
  onRemove?: () => void;
  uploading?: boolean;
  onInvalidFile?: (reason: string) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndUpload = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      onInvalidFile?.("Sadece PNG, JPEG veya WEBP görsel kabul edilir.");
      return;
    }
    if (file.size > MAX_BYTES) {
      onInvalidFile?.("Görsel 8MB sınırını aşıyor.");
      return;
    }
    onUpload(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    validateAndUpload(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm text-neutral-400">{label}</span>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !imageUrl && inputRef.current?.click()}
        className={`group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors ${
          dragOver ? "border-accent bg-accent/10" : "border-white/10 bg-black/20"
        } ${!imageUrl ? "cursor-pointer hover:border-accent/50" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={(e) => {
            validateAndUpload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {uploading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50">
            <Spinner />
          </div>
        )}

        {imageUrl ? (
          <>
            <img src={imageUrl} alt={label} className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/0 opacity-0 transition-all group-hover:bg-black/50 group-hover:opacity-100">
              <IconButton
                icon={Upload}
                tone="default"
                className="bg-white/10 hover:bg-white/20"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
              />
              {onRemove && (
                <IconButton
                  icon={Trash2}
                  tone="danger"
                  className="bg-white/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove();
                  }}
                />
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-neutral-500">
            <ImageOff size={22} strokeWidth={1.5} />
            <span className="text-xs">Sürükle-bırak ya da tıkla</span>
          </div>
        )}
      </div>
    </div>
  );
}
