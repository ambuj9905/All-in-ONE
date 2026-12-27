"use client";

import { useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";

export default function ImageField({
  value,
  onChange,
  label = "Image",
  error,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  error?: (msg: string) => void;
}) {
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      error?.("Image must be 5 MB or smaller.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Upload failed.");
      onChange(data.url);
    } catch (err) {
      error?.(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function applyUrl() {
    const v = url.trim();
    if (!v) return;
    if (!v.startsWith("/") && !/^https:\/\//i.test(v)) {
      error?.("Image URL must start with / or https://");
      return;
    }
    onChange(v);
    setUrl("");
  }

  return (
    <div className="image-field">
      <span className="field-label">{label}</span>
      {value ? (
        <div className="image-field-preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Selected preview" />
          <button type="button" onClick={() => onChange("")} aria-label="Remove image">
            <X size={16} />
          </button>
        </div>
      ) : (
        <div className="image-empty" style={{ padding: 22 }}>
          <ImageIcon size={24} />
          <p>No image selected yet.</p>
        </div>
      )}
      <div className="image-controls">
        <label className={`upload-btn ${uploading ? "is-busy" : ""}`}>
          <Upload size={16} /> {uploading ? "Uploading…" : value ? "Replace image" : "Upload image"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} disabled={uploading} />
        </label>
        <div className="image-url-row">
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Or paste /images/… or https://… URL" aria-label="Image URL" />
          <button type="button" className="btn btn-outline btn-sm" onClick={applyUrl}>Use URL</button>
        </div>
      </div>
    </div>
  );
}
