import { useState } from "react";
import { apiFetch } from "@/lib/api";
import QrCodeCard from "@/components/QrCodeCard";
import {
  ShareNetwork,
  SpinnerGap,
  Copy,
  Check,
  QrCode,
  WarningCircle,
  X,
} from "@phosphor-icons/react";

/**
 * Reusable "Share via Link" button for any tool output.
 * Uploads the generated output directly to /share/upload without requiring
 * the user to download and re-upload the file.
 */
export default function ShareViaLinkButton({
  url,
  blob,
  text,
  getFile,
  filename = "shared-file",
  expiryHours = 24,
  label = "Share via Link",
  className = "",
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [shareData, setShareData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [error, setError] = useState(null);

  const resolveFile = async () => {
    if (typeof getFile === "function") {
      const result = await getFile();
      if (result instanceof File) return result;
      if (result instanceof Blob) {
        return new File([result], filename, { type: result.type || "application/octet-stream" });
      }
    }
    if (blob) {
      if (blob instanceof File) return blob;
      return new File([blob], filename, { type: blob.type || "application/octet-stream" });
    }
    if (typeof text === "string") {
      const textBlob = new Blob([text], { type: "text/plain;charset=utf-8" });
      return new File([textBlob], filename, { type: "text/plain" });
    }
    if (url) {
      const res = await fetch(url);
      const fetchedBlob = await res.blob();
      return new File([fetchedBlob], filename, {
        type: fetchedBlob.type || "application/octet-stream",
      });
    }
    throw new Error("No output file available to share.");
  };

  const handleShare = async () => {
    setIsUploading(true);
    setError(null);
    try {
      const fileToShare = await resolveFile();
      const formData = new FormData();
      formData.append("file", fileToShare);
      formData.append("expiryHours", String(expiryHours));

      const res = await apiFetch("/share/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate share link.");
      }
      setShareData(data);
      setShowQr(false);
    } catch (err) {
      setError(err.message || "Could not create share link.");
    } finally {
      setIsUploading(false);
    }
  };

  const fullShareUrl = shareData ? `${window.location.origin}/share/${shareData.shareId}` : "";

  const handleCopy = () => {
    if (!fullShareUrl) return;
    navigator.clipboard.writeText(fullShareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="inline-flex flex-col items-center gap-2 w-full sm:w-auto">
      <button
        type="button"
        onClick={handleShare}
        disabled={isUploading}
        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-400 text-emerald-300 font-semibold text-sm transition cursor-pointer disabled:opacity-50 ${className}`}
      >
        {isUploading ? (
          <>
            <SpinnerGap size={16} className="animate-spin" />
            <span>Creating Link...</span>
          </>
        ) : (
          <>
            <ShareNetwork size={16} weight="duotone" />
            <span>{label}</span>
          </>
        )}
      </button>

      {error && (
        <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-1.5 max-w-sm">
          <WarningCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {shareData && (
        <div className="w-full max-w-md p-3.5 rounded-xl bg-black/80 border border-emerald-500/30 space-y-3 text-left shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-300">Share Link Ready (24h)</span>
            <button
              type="button"
              onClick={() => {
                setShareData(null);
                setShowQr(false);
              }}
              aria-label="Close share link"
              className="p-1 rounded-md text-white/50 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={fullShareUrl}
              className="w-full bg-transparent text-emerald-300 text-xs font-mono truncate focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold transition cursor-pointer"
            >
              {copied ? <Check size={13} weight="bold" /> : <Copy size={13} weight="bold" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowQr((prev) => !prev)}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition cursor-pointer"
              title="Create QR Code"
            >
              <QrCode size={13} weight="duotone" className="text-emerald-400" />
              <span>{showQr ? "Hide QR" : "QR"}</span>
            </button>
          </div>

          {showQr && <QrCodeCard url={fullShareUrl} />}
        </div>
      )}
    </div>
  );
}
