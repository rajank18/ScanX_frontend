import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { DownloadSimple, QrCode } from "@phosphor-icons/react";

/**
 * Renders a scannable QR code for a given URL with an option to download as SVG.
 */
export default function QrCodeCard({ url, label = "Scan to open link" }) {
  const [svgMarkup, setSvgMarkup] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    QRCode.toString(url, {
      type: "svg",
      width: 180,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    })
      .then((svg) => {
        if (!cancelled) {
          setSvgMarkup(svg);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Could not generate QR code.");
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  const handleDownloadQr = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = "scanx-share-qr.svg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
  };

  if (!url) return null;

  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center gap-3">
      <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-300">
        <QrCode size={15} weight="duotone" />
        <span>{label}</span>
      </div>

      {error ? (
        <p className="text-xs text-red-400">{error}</p>
      ) : svgMarkup ? (
        <div
          className="p-2.5 rounded-xl bg-white shadow-lg"
          aria-label="Share link QR code"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : null}

      {svgMarkup && (
        <button
          type="button"
          onClick={handleDownloadQr}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition cursor-pointer"
        >
          <DownloadSimple size={14} weight="bold" />
          <span>Download QR</span>
        </button>
      )}
    </div>
  );
}
