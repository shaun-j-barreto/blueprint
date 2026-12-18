"use client";

import type { CropPixels } from "@/lib/cropImage";
import { Loader2, RotateCcw, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import Cropper, { type Area } from "react-easy-crop";

type AvatarCropDialogProps = {
  imageSrc: string | null;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: (pixels: CropPixels) => void;
};

type CropDialogContentProps = AvatarCropDialogProps & {
  titleId: string;
  descriptionId: string;
};

/**
 * Stateful body lives in a keyed child so selecting a new image starts with a
 * fresh crop and zoom without resetting state from an effect.
 */
function CropDialogContent({
  imageSrc,
  busy,
  onCancel,
  onConfirm,
  titleId,
  descriptionId,
}: CropDialogContentProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  return (
    <div className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="bp-eyebrow">Profile photo</p>
          <h2 id={titleId} className="text-brand-900 mt-1 text-base font-semibold">
            Crop your photo
          </h2>
          <p
            id={descriptionId}
            className="text-brand-700 mt-1 text-xs leading-relaxed"
          >
            Drag to reposition and use the slider to zoom. Arrow keys nudge
            the image when the crop area is focused.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          aria-label="Close crop dialog"
          className="text-brand-700 hover:bg-brand-300 hover:text-brand-900 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="bg-brand-900 relative mt-4 h-72 w-full overflow-hidden sm:h-80">
        {imageSrc && (
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="rect"
            showGrid={false}
            keyboardStep={5}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_area, pixels) => setCroppedAreaPixels(pixels)}
          />
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label
          htmlFor="avatar-zoom"
          className="text-brand-700 shrink-0 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase"
        >
          Zoom
        </label>
        <input
          id="avatar-zoom"
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          disabled={busy}
          onChange={(event) => setZoom(Number(event.target.value))}
          className="accent-indigo-600 h-1.5 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        />
        <button
          type="button"
          onClick={() => {
            setCrop({ x: 0, y: 0 });
            setZoom(1);
          }}
          disabled={busy}
          className="border-brand-500 text-brand-800 hover:bg-brand-300 inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 border px-2.5 text-[11px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none disabled:opacity-50"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      <div className="border-brand-500/70 mt-5 flex justify-end gap-2 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="border-brand-500 bg-brand-100 text-brand-800 hover:bg-brand-300 inline-flex h-9 cursor-pointer items-center justify-center border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            if (croppedAreaPixels) onConfirm(croppedAreaPixels);
          }}
          disabled={busy || !croppedAreaPixels}
          className="bg-brand-900 text-brand-100 hover:bg-brand-800 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy && (
            <Loader2
              className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          {busy ? "Uploading…" : "Use photo"}
        </button>
      </div>
    </div>
  );
}

/**
 * Square crop dialog for a newly selected profile photo. Uses a native modal
 * dialog so focus trapping, Escape handling and focus restoration come from
 * the platform; `react-easy-crop` adds pointer/touch pan and zoom.
 */
export default function AvatarCropDialog({
  imageSrc,
  busy = false,
  onCancel,
  onConfirm,
}: AvatarCropDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const open = Boolean(imageSrc);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleCancel = () => {
    if (!busy) onCancel();
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) handleCancel();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        handleCancel();
      }}
      onClick={handleBackdropClick}
      className="border-brand-500 bg-brand-100 text-brand-800 m-auto w-[calc(100%-2rem)] max-w-lg border p-0"
    >
      <CropDialogContent
        key={imageSrc ?? "closed"}
        imageSrc={imageSrc}
        busy={busy}
        onCancel={handleCancel}
        onConfirm={onConfirm}
        titleId={titleId}
        descriptionId={descriptionId}
      />
    </dialog>
  );
}
