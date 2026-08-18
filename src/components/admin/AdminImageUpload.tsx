"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { ImagePlus, Link2, Loader2, Upload, X } from "lucide-react";

type ImageMode = "url" | "upload";

type AdminImageUploadProps = {
  value: string;
  onChange: (url: string) => void;
  label?: string;
};

export function AdminImageUpload({
  value,
  onChange,
  label = "Item image",
}: AdminImageUploadProps) {
  const [mode, setMode] = useState<ImageMode>("upload");
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [urlDraft, setUrlDraft] = useState(value);

  const uploadFile = useCallback(
    async (files: FileList | File[]) => {
      const file = Array.from(files).find((f) => f.type.startsWith("image/"));
      if (!file) {
        setUploadError("Please choose an image file.");
        return;
      }

      setIsUploading(true);
      setUploadError("");

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error ?? "Upload failed.");
        }

        onChange(data.url);
        setUrlDraft(data.url);
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : "Upload failed.");
      } finally {
        setIsUploading(false);
      }
    },
    [onChange],
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      void uploadFile(e.target.files);
      e.target.value = "";
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) {
      void uploadFile(e.dataTransfer.files);
    }
  };

  const applyUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) {
      setUploadError("Enter an image URL.");
      return;
    }
    try {
      new URL(trimmed);
      onChange(trimmed);
      setUploadError("");
    } catch {
      setUploadError("Enter a valid image URL.");
    }
  };

  const clearImage = () => {
    onChange("");
    setUrlDraft("");
    setUploadError("");
  };

  return (
    <div className="np-admin__field">
      <label>{label}</label>

      <div className="np-admin__image-tabs" role="tablist" aria-label="Image source">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "upload"}
          className={`np-admin__image-tab ${mode === "upload" ? "np-admin__image-tab--active" : ""}`}
          onClick={() => setMode("upload")}
        >
          <Upload className="h-3.5 w-3.5" aria-hidden />
          Upload image
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "url"}
          className={`np-admin__image-tab ${mode === "url" ? "np-admin__image-tab--active" : ""}`}
          onClick={() => {
            setMode("url");
            setUrlDraft(value);
          }}
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden />
          Image URL
        </button>
      </div>

      {mode === "upload" ? (
        <div
          className={`np-admin__upload-drop ${dragOver ? "np-admin__upload-drop--active" : ""} ${
            isUploading ? "np-admin__upload-drop--loading" : ""
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          {isUploading ? (
            <>
              <Loader2 className="np-admin__upload-icon np-admin__upload-icon--spin" aria-hidden />
              <span>Uploading to Cloudinary…</span>
            </>
          ) : (
            <>
              <ImagePlus className="np-admin__upload-icon" aria-hidden />
              <span>Drag & drop an image, or click to browse</span>
              <span className="np-admin__upload-hint">PNG, JPG, WebP, GIF — max 4MB</span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            className="np-admin__upload-input"
            onChange={onInputChange}
            disabled={isUploading}
          />
        </div>
      ) : (
        <div className="np-admin__upload-url-panel">
          <input
            type="url"
            placeholder="https://example.com/image.jpg"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyUrl();
              }
            }}
          />
          <button
            type="button"
            className="np-admin__btn np-admin__btn--primary np-admin__btn--sm"
            onClick={applyUrl}
          >
            Use URL
          </button>
        </div>
      )}

      {uploadError && <p className="np-admin__upload-error">{uploadError}</p>}

      {value ? (
        <div className="np-admin__upload-preview">
          <div className="np-admin__upload-preview-img">
            <Image
              src={value}
              alt="Selected preview"
              width={320}
              height={200}
              className="np-admin__upload-img"
              unoptimized
            />
          </div>
          <div className="np-admin__upload-preview-actions">
            <button
              type="button"
              className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
              onClick={clearImage}
            >
              <X className="h-3.5 w-3.5" aria-hidden />
              Remove image
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
