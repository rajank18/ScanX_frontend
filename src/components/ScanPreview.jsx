import ShareViaLinkButton from "@/components/ShareViaLinkButton";

export default function ScanPreview({ scannedBlobUrl, format }) {
    if (!scannedBlobUrl) return null;
  
    const isPdf = format === "pdf";
    const downloadName = isPdf ? "scanned.pdf" : "scanned.png";
  
    return (
      <div className="flex flex-col items-center p-4 gap-3">
        <h2 className="text-lg font-semibold">Scanned {isPdf ? "PDF" : "Image"}</h2>
        {!isPdf && (
          <img src={scannedBlobUrl} alt="scanned" className="w-50 h-auto rounded-md shadow-md" />
        )}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={scannedBlobUrl}
            download={downloadName}
            className="px-4 py-2.5 bg-black text-gray-100 rounded-xl border border-white/15 hover:border-emerald-500/40 transition text-sm font-semibold"
          >
            Download {isPdf ? "PDF" : "PNG"}
          </a>
          <ShareViaLinkButton url={scannedBlobUrl} filename={downloadName} />
        </div>
      </div>
    );
  }
  