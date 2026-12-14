import { useState, useEffect } from "react";
import SEO from "@/components/SEO";
import UnifiedDropzone from "@/components/ui/UnifiedDropzone";
import PageInfoSection from "@/components/PageInfoSection";
import ShareViaLinkButton from "@/components/ShareViaLinkButton";
import { apiFetch } from "@/lib/api";
import {
  Lock,
  LockOpen,
  Eye,
  EyeSlash,
  DownloadSimple,
  CheckCircle,
  WarningCircle,
  SpinnerGap,
  FilePdf,
} from "@phosphor-icons/react";

export default function PdfLockUnlock() {
  const [mode, setMode] = useState("lock"); // "lock" | "unlock"
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [outputBlobUrl, setOutputBlobUrl] = useState(null);
  const [outputFilename, setOutputFilename] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    return () => {
      if (outputBlobUrl) URL.revokeObjectURL(outputBlobUrl);
    };
  }, [outputBlobUrl]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setError(null);
    if (outputBlobUrl) {
      URL.revokeObjectURL(outputBlobUrl);
      setOutputBlobUrl(null);
    }
  };

  const handleFileSelect = (selected) => {
    setError(null);
    if (outputBlobUrl) {
      URL.revokeObjectURL(outputBlobUrl);
      setOutputBlobUrl(null);
    }
    if (!selected) return;
    if (selected.type && selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a valid PDF file.");
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a PDF file first.");
      return;
    }
    if (!password) {
      setError("Please enter a password.");
      return;
    }
    if (mode === "lock" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("pdf", file);
      formData.append("password", password);

      const endpoint = mode === "lock" ? "/pdf-security/lock" : "/pdf-security/unlock";
      const res = await apiFetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Failed to ${mode} PDF.`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const baseName = file.name.replace(/\.pdf$/i, "");
      const suffix = mode === "lock" ? "locked" : "unlocked";

      setOutputFilename(`${baseName}-${suffix}.pdf`);
      setOutputBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch (err) {
      setError(err.message || `An error occurred while trying to ${mode} the PDF.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPassword("");
    setConfirmPassword("");
    setError(null);
    if (outputBlobUrl) {
      URL.revokeObjectURL(outputBlobUrl);
      setOutputBlobUrl(null);
    }
  };

  return (
    <>
      <SEO
        title="PDF Lock & Unlock - Password Protect or Decrypt PDFs - ScanX"
        description="Encrypt PDF files with a strong password or remove password protection from unlocked PDFs instantly and privately."
        keywords="lock pdf, unlock pdf, password protect pdf, remove pdf password, encrypt pdf, decrypt pdf"
        canonical="/pdf-lock"
      />

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-3">
            {mode === "lock" ? <Lock size={14} weight="duotone" /> : <LockOpen size={14} weight="duotone" />}
            <span>PDF Security • Encrypt & Decrypt</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white">
            PDF Password Lock & Unlock
          </h1>
          <p className="mt-2 text-white/60 text-sm sm:text-base max-w-xl mx-auto">
            Add password protection to sensitive PDFs or permanently remove password restrictions when you know the password.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => handleModeChange("lock")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              mode === "lock"
                ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                : "bg-white/5 text-white/70 hover:bg-white/10 border border-white/10"
            }`}
          >
            <Lock size={16} weight="duotone" />
            <span>Lock PDF</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("unlock")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              mode === "unlock"
                ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                : "bg-white/5 text-white/70 hover:bg-white/10 border border-white/10"
            }`}
          >
            <LockOpen size={16} weight="duotone" />
            <span>Unlock PDF</span>
          </button>
        </div>

        {!outputBlobUrl ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <UnifiedDropzone
              id="pdf-security-dropzone"
              accept=".pdf,application/pdf"
              title={mode === "lock" ? "Choose PDF to Lock" : "Choose Locked PDF to Unlock"}
              subtitle="Drag & drop your PDF file here, or click to browse"
              iconType="pdf"
              onFileSelect={handleFileSelect}
            />

            {file && (
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <FilePdf size={26} weight="duotone" className="text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{file.name}</p>
                    <p className="text-xs text-white/50">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs text-white/60 hover:text-white px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 transition cursor-pointer shrink-0"
                >
                  Change
                </button>
              </div>
            )}

            <div className="p-5 rounded-2xl bg-black/60 border border-white/10 space-y-4">
              <div>
                <label htmlFor="pdf-password-input" className="block text-xs font-semibold text-white/80 mb-1.5">
                  {mode === "lock" ? "Set PDF Password" : "Current PDF Password"}
                </label>
                <div className="relative">
                  <input
                    id="pdf-password-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "lock" ? "Enter a strong password" : "Enter the PDF password"}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-black/60 border border-white/15 text-white text-sm focus:outline-none focus:border-emerald-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {mode === "lock" && (
                <div>
                  <label htmlFor="pdf-confirm-password-input" className="block text-xs font-semibold text-white/80 mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    id="pdf-confirm-password-input"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-sm focus:outline-none focus:border-emerald-400"
                  />
                </div>
              )}
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm flex items-center gap-2">
                <WarningCircle size={20} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!file || !password || isProcessing}
              className="w-full py-3.5 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-semibold text-sm transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <SpinnerGap size={18} className="animate-spin" />
                  <span>{mode === "lock" ? "Encrypting PDF..." : "Unlocking PDF..."}</span>
                </>
              ) : (
                <>
                  {mode === "lock" ? <Lock size={18} weight="bold" /> : <LockOpen size={18} weight="bold" />}
                  <span>{mode === "lock" ? "Lock PDF with Password" : "Unlock PDF"}</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="p-6 sm:p-8 rounded-2xl bg-black/80 border border-emerald-500/30 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle size={36} weight="duotone" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">
                {mode === "lock" ? "PDF Locked Successfully!" : "PDF Unlocked Successfully!"}
              </h2>
              <p className="text-xs text-white/60 mt-1">{outputFilename}</p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={outputBlobUrl}
                download={outputFilename}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-sm transition shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                <DownloadSimple size={18} weight="bold" />
                <span>Download {mode === "lock" ? "Locked" : "Unlocked"} PDF</span>
              </a>
              <ShareViaLinkButton url={outputBlobUrl} filename={outputFilename} />
              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition cursor-pointer"
              >
                Process Another PDF
              </button>
            </div>
          </div>
        )}

        <PageInfoSection
          aboutTitle="About PDF Password Lock & Unlock"
          aboutText="Protect confidential PDF documents with password encryption before sharing, or remove password prompts from PDFs you already have the password for."
          howItWorks={[
            "Choose Lock PDF or Unlock PDF mode.",
            "Upload your PDF document and enter the password.",
            "Download your secured or unlocked PDF, or share it directly via link.",
          ]}
          faqs={[
            {
              question: "Can I unlock a PDF without knowing the password?",
              answer: "No. Unlocking requires the valid document password to decrypt the file.",
            },
            {
              question: "Are my PDFs or passwords stored on the server?",
              answer: "No. Files are processed ephemerally in temporary storage and automatically purged.",
            },
          ]}
        />
      </div>
    </>
  );
}
