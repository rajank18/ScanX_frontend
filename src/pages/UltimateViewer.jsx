import { useEffect, useRef, useState } from "react";
import SEO from "@/components/SEO";
import WebViewer from "@pdftron/webviewer";
import PageInfoSection from "@/components/PageInfoSection";
import UnifiedDropzone from "@/components/ui/UnifiedDropzone";
import { Lock, PenNib, X } from "@phosphor-icons/react";

const SUPPORTED_EXTENSIONS = ["pdf", "docx", "doc", "xlsx", "xls"];

export default function UltimateViewer() {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewerReady, setViewerReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [passwordPrompt, setPasswordPrompt] = useState({ open: false, error: "" });
  const [passwordInput, setPasswordInput] = useState("");

  const viewerRef = useRef(null);
  const viewerInstanceRef = useRef(null);
  const pendingDocumentUrlRef = useRef(null);
  const pendingExtensionRef = useRef(null);
  const passwordCallbackRef = useRef(null);
  const hasTriedPasswordRef = useRef(false);

  const buildLoadOptions = (extension) => ({
    extension: extension || undefined,
    getPassword: (callback) => {
      passwordCallbackRef.current = callback;
      setIsLoading(false);
      setPasswordPrompt({
        open: true,
        error: hasTriedPasswordRef.current ? "Incorrect password. Please try again." : "",
      });
    },
  });

  useEffect(() => {
    if (!file || !viewerRef.current || viewerInstanceRef.current) return;

    WebViewer(
      {
        path: "/webviewer",
        fullAPI: true,
      },
      viewerRef.current
    )
      .then((instance) => {
        viewerInstanceRef.current = instance;
        const { UI } = instance;

        // Enable Signature / Fill & Sign tools inside WebViewer
        if (UI.Feature) {
          UI.enableFeatures(
            [UI.Feature.Initials, UI.Feature.SavedSignaturesTab].filter(Boolean)
          );
        }
        if (typeof UI.enableElements === "function") {
          UI.enableElements(["toolbarGroup-FillAndSign", "signatureToolGroupButton"]);
        }

        setViewerReady(true);

        if (pendingDocumentUrlRef.current) {
          UI.loadDocument(
            pendingDocumentUrlRef.current,
            buildLoadOptions(pendingExtensionRef.current)
          )
            .then(() => {
              hasTriedPasswordRef.current = false;
              setIsLoading(false);
            })
            .catch((error) => {
              setErrorMessage(`Failed to load document in WebViewer. ${error.message || ""}`);
              setIsLoading(false);
            });
        }
      })
      .catch((error) => {
        setErrorMessage(`Failed to initialize WebViewer. ${error.message || ""}`);
        setIsLoading(false);
      });
  }, [file]);

  useEffect(() => {
    return () => {
      if (pendingDocumentUrlRef.current) {
        URL.revokeObjectURL(pendingDocumentUrlRef.current);
        pendingDocumentUrlRef.current = null;
      }
      pendingExtensionRef.current = null;
    };
  }, []);

  const handleFileSelect = async (event) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setErrorMessage("");
    setIsLoading(true);
    hasTriedPasswordRef.current = false;
    setPasswordPrompt({ open: false, error: "" });
    setPasswordInput("");

    const extension = selectedFile.name.split(".").pop()?.toLowerCase() || "";

    if (!SUPPORTED_EXTENSIONS.includes(extension)) {
      setFile(null);
      setErrorMessage("Unsupported file type. Please upload PDF, DOCX, DOC, XLSX, or XLS files.");
      setIsLoading(false);
      return;
    }

    setFile(selectedFile);

    if (pendingDocumentUrlRef.current) {
      URL.revokeObjectURL(pendingDocumentUrlRef.current);
      pendingDocumentUrlRef.current = null;
    }
    pendingExtensionRef.current = extension;

    const nextDocumentUrl = URL.createObjectURL(selectedFile);
    pendingDocumentUrlRef.current = nextDocumentUrl;

    try {
      if (viewerInstanceRef.current) {
        await viewerInstanceRef.current.UI.loadDocument(
          nextDocumentUrl,
          buildLoadOptions(extension)
        );
        hasTriedPasswordRef.current = false;
        setIsLoading(false);
      }
    } catch (error) {
      setErrorMessage(`Failed to load document in WebViewer. ${error.message || ""}`);
      setIsLoading(false);
    }
  };

  const handleActivateSign = () => {
    const instance = viewerInstanceRef.current;
    if (!instance) return;
    const { UI, Core } = instance;
    if (typeof UI.setToolbarGroup === "function") {
      UI.setToolbarGroup("toolbarGroup-FillAndSign");
    }
    if (Core?.Tools?.ToolNames?.SIGNATURE && typeof UI.setToolMode === "function") {
      UI.setToolMode(Core.Tools.ToolNames.SIGNATURE);
    }
    if (typeof UI.openElements === "function") {
      UI.openElements(["signatureModal"]);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!passwordCallbackRef.current) return;
    hasTriedPasswordRef.current = true;
    const cb = passwordCallbackRef.current;
    passwordCallbackRef.current = null;
    setPasswordPrompt({ open: false, error: "" });
    setIsLoading(true);
    cb(passwordInput);
    setPasswordInput("");
  };

  const handlePasswordCancel = () => {
    passwordCallbackRef.current = null;
    hasTriedPasswordRef.current = false;
    setPasswordPrompt({ open: false, error: "" });
    setPasswordInput("");
    setIsLoading(false);
    setFile(null);
    setErrorMessage("Document requires a password to open.");
  };

  return (
    <>
      <SEO
        title="Ultimate Document Viewer - View PDF, DOCX, Excel Online"
        description="View PDF, Word documents, and Excel files directly in your browser using WebViewer."
        keywords="document viewer, webviewer, pdf viewer, docx viewer, excel viewer"
        canonical="/viewer"
      />

      <div className="w-full max-w-2xl mx-auto text-gray-100 mb-6">
        <div 
          onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const dropped = e.dataTransfer?.files?.[0];
            if (dropped) {
              handleFileSelect({ target: { files: [dropped] } });
            }
          }}
          className="backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0d1614]/90 text-center shadow-2xl"
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Ultimate Document Viewer</h2>
          <p className="text-white/60 mb-6 text-sm">WebViewer powered preview for PDF, Word, and Excel files</p>

          <UnifiedDropzone
            onFileSelect={(selectedFile) => handleFileSelect({ target: { files: [selectedFile] } })}
            accept=".pdf,.docx,.doc,.xlsx,.xls"
            title="Choose a file (PDF, DOCX, DOC, XLSX, XLS)"
            subtitle="Drag & drop or click to preview in browser"
            iconType="file"
          />

          {file && (
            <div className="mt-4 py-1.5 px-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg inline-block">
              <p className="text-xs font-semibold text-emerald-300">
                Selected: {file.name}
              </p>
            </div>
          )}

          {errorMessage && (
            <div className="text-red-400 mt-4 p-3 bg-red-400/10 rounded-lg text-sm border border-red-500/20">{errorMessage}</div>
          )}
        </div>

        {isLoading && (
          <div className="backdrop-blur-md p-6 rounded-2xl border border-white/10 bg-[#0d1614]/90 text-center my-6 shadow-2xl">
            <p className="text-emerald-400 font-semibold animate-pulse">Loading document...</p>
          </div>
        )}

        {file && (
          <div className="backdrop-blur-md p-4 rounded-2xl border border-white/10 bg-[#0d1614]/90 shadow-2xl mt-6 space-y-3">
            {viewerReady && file.name.toLowerCase().endsWith(".pdf") && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="text-xs text-white/60">
                  Tip: Use the <strong className="text-emerald-300">Sign PDF</strong> tool to draw, type, or place signatures directly on pages.
                </span>
                <button
                  type="button"
                  onClick={handleActivateSign}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition cursor-pointer shadow"
                >
                  <PenNib size={15} weight="duotone" />
                  <span>Sign PDF</span>
                </button>
              </div>
            )}
            <div
              ref={viewerRef}
              className="bg-black/60 rounded-xl overflow-hidden border border-white/10"
              style={{ height: "700px", width: "100%" }}
            />
          </div>
        )}

        {passwordPrompt.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <form
              onSubmit={handlePasswordSubmit}
              className="w-full max-w-md rounded-2xl bg-[#0d1614] border border-emerald-500/30 p-6 shadow-2xl space-y-4 text-left"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Lock size={20} weight="duotone" />
                  <h3 className="text-lg font-bold text-white">Password Protected PDF</h3>
                </div>
                <button
                  type="button"
                  onClick={handlePasswordCancel}
                  aria-label="Cancel password prompt"
                  className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-white/65">
                Enter the password for <span className="text-white font-medium">{file?.name}</span> to unlock and view it.
              </p>

              {passwordPrompt.error && (
                <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/25 text-red-300 text-xs">
                  {passwordPrompt.error}
                </div>
              )}

              <input
                type="password"
                autoFocus
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter PDF password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-sm focus:outline-none focus:border-emerald-400"
              />

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handlePasswordCancel}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold transition cursor-pointer"
                >
                  Unlock & Open
                </button>
              </div>
            </form>
          </div>
        )}

        <PageInfoSection
          aboutTitle="About Ultimate Viewer"
          aboutText="Ultimate Viewer lets you preview supported PDF, Word, and Excel files directly in your browser using WebViewer. It helps quickly inspect documents without downloading separate desktop apps."
          howItWorks={[
            "Upload a supported file like PDF, DOCX, or XLSX.",
            "WebViewer loads the document in an interactive preview area.",
            "Review content and upload another file anytime.",
          ]}
          faqs={[
            {
              question: "Which formats can I open?",
              answer: "You can open supported formats like PDF, DOCX/DOC, and XLSX/XLS in this viewer flow.",
            },
            {
              question: "Do I need to install software?",
              answer: "No, preview happens directly in your browser.",
            },
            {
              question: "Why did first-load errors happen earlier?",
              answer: "The viewer now passes extension metadata correctly on first load to prevent parser mismatch errors.",
            },
          ]}
        />
      </div>
    </>
  );
}
