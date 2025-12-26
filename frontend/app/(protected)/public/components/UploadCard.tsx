"use client";

import React, { useRef, useState } from "react";
import { api } from "@/app/lib/axios";
import clsx from "clsx";

type Mode = "profile" | "gallery";

interface UploadCardProps {
  mode: Mode;
  current?: string | null; // current profile image URL for profile mode
  onSuccess?: () => void; // callback to refresh profile/gallery
}

export default function UploadCard({ mode, current, onSuccess }: UploadCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selected, setSelected] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept = "image/jpeg,image/png,image/jpg";

  function handleChoose() {
    inputRef.current?.click();
  }

  function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const files = e.target.files;
    if (!files) return;
    const arr = Array.from(files);
    if (mode === "profile" && arr.length > 1) {
      arr.splice(1); // only keep first
    }
    setSelected(arr);
    setPreviews(arr.map((f) => URL.createObjectURL(f)));
  }

  async function doUpload() {
    if (selected.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      if (mode === "profile") {
        const fd = new FormData();
        fd.append("image", selected[0]);
        await api.post("/profile/images/", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        // gallery: upload files one-by-one
        for (const file of selected) {
          const fd = new FormData();
          fd.append("image", file);
          await api.post("/gallery/images/", fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        }
      }

      setSelected([]);
      setPreviews([]);
      onSuccess?.();
    } catch (err: any) {
      setError(err?.response?.data || err?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="w-full max-w-md bg-white shadow rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">{mode === "profile" ? "Profile Image" : "Gallery"}</h3>
        <div className="text-sm text-slate-500">{mode === "profile" ? "Single" : "Multiple"} upload</div>
      </div>

      <div className="flex flex-col gap-3">
        {/* preview area */}
        <div className="flex gap-3 flex-wrap">
          {previews.length > 0 ? (
            previews.map((p, i) => (
              <div key={p} className="w-24 h-24 rounded overflow-hidden border">
                <img src={p} className="object-cover w-full h-full" alt={`preview-${i}`} />
              </div>
            ))
          ) : current ? (
            <div className="w-24 h-24 rounded overflow-hidden border">
              <img src={current} className="object-cover w-full h-full" alt="current" />
            </div>
          ) : (
            <div className="w-24 h-24 rounded bg-slate-50 border flex items-center justify-center text-slate-400">No image</div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={mode === "gallery"}
          onChange={onFiles}
          className="hidden"
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleChoose}
            className="px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
            disabled={uploading}
          >
            Choose {mode === "profile" ? "image" : "images"}
          </button>

          <button
            type="button"
            onClick={doUpload}
            disabled={uploading || selected.length === 0}
            className={clsx("px-3 py-2 rounded border", {
              "bg-green-600 text-white": selected.length > 0 && !uploading,
              "opacity-60": uploading || selected.length === 0,
            })}
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>

          {selected.length > 0 && (
            <div className="text-sm text-slate-500">{selected.length} file(s) ready</div>
          )}
        </div>

        {error && <div className="text-sm text-red-600">{String(error)}</div>}
      </div>
    </div>
  );
}
