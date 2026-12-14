import { useState, useEffect } from "react";
import SEO from "@/components/SEO";
import UnifiedDropzone from "@/components/ui/UnifiedDropzone";
import PageInfoSection from "@/components/PageInfoSection";
import ShareViaLinkButton from "@/components/ShareViaLinkButton";
import { PDFDocument } from "pdf-lib";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import pdfWorker from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
  useSortable,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Scissors,
  Trash,
  ArrowsOutCardinal,
  ArrowLeft,
  ArrowRight,
  ArrowCounterClockwise,
  MagnifyingGlassPlus,
  DownloadSimple,
  SpinnerGap,
  WarningCircle,
  CheckCircle,
  X,
  FilePdf,
} from "@phosphor-icons/react";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function SortablePageCard({
  page,
  index,
  total,
  onDelete,
  onMoveLeft,
  onMoveRight,
  onPreview,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-2xl bg-black/70 border transition-all p-3 flex flex-col items-center select-none ${
        isDragging
          ? "border-emerald-400 ring-2 ring-emerald-500/40 shadow-2xl shadow-emerald-500/20 opacity-85 z-20"
          : "border-white/10 hover:border-emerald-500/40"
      }`}
    >
      {/* Top Bar: Position Badge & Drag Handle */}
      <div className="w-full flex items-center justify-between mb-2">
        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
          Pos {index + 1}
        </span>
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag page ${page.originalPageNumber}`}
          title="Drag to reorder"
          className="p-1 rounded-lg text-white/50 hover:text-emerald-400 hover:bg-white/5 cursor-grab active:cursor-grabbing transition"
        >
          <ArrowsOutCardinal size={16} weight="duotone" />
        </button>
      </div>

      {/* Page Thumbnail Preview */}
      <div
        onClick={() => onPreview(page)}
        className="relative w-full aspect-[3/4] rounded-xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center cursor-pointer group/thumb"
      >
        <img
          src={page.previewUrl}
          alt={`Page ${page.originalPageNumber}`}
          className="w-full h-full object-contain bg-white"
          draggable={false}
        />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/80 text-white text-xs font-medium border border-white/15">
            <MagnifyingGlassPlus size={14} />
            Preview
          </span>
        </div>
      </div>

      {/* Original Page Label */}
      <p className="mt-2 text-xs text-white/60 font-medium">
        Original Page {page.originalPageNumber}
      </p>

      {/* Action Controls: Move Left / Delete / Move Right */}
      <div className="mt-2.5 w-full flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() => onMoveLeft(index)}
          disabled={index === 0}
          aria-label={`Move page ${page.originalPageNumber} left`}
          title="Move Left"
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed text-white/80 transition cursor-pointer"
        >
          <ArrowLeft size={14} weight="bold" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(page.id)}
          aria-label={`Delete page ${page.originalPageNumber}`}
          title="Remove this page"
          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/25 text-red-300 text-xs font-semibold transition cursor-pointer"
        >
          <Trash size={14} weight="duotone" />
          <span>Delete</span>
        </button>

        <button
          type="button"
          onClick={() => onMoveRight(index)}
          disabled={index === total - 1}
          aria-label={`Move page ${page.originalPageNumber} right`}
          title="Move Right"
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed text-white/80 transition cursor-pointer"
        >
          <ArrowRight size={14} weight="bold" />
        </button>
      </div>
    </div>
  );
}

export default function RemovePdfPages() {
  const [file, setFile] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [initialPages, setInitialPages] = useState([]);
  const [pages, setPages] = useState([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractProgress, setExtractProgress] = useState({ current: 0, total: 0 });
  const [isBuilding, setIsBuilding] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [previewPage, setPreviewPage] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Clean up blob URLs on unmount or when replaced
  useEffect(() => {
    return () => {
      initialPages.forEach((p) => {
        if (p.previewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(p.previewUrl);
        }
      });
    };
  }, [initialPages]);

  const extractPdfPages = async (selectedFile) => {
    if (!selectedFile) return;

    const isPdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name?.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please upload a valid PDF file.");
      return;
    }

    // Revoke previous previews
    initialPages.forEach((p) => {
      if (p.previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(p.previewUrl);
      }
    });

    setFile(selectedFile);
    setError("");
    setSuccessMsg("");
    setPages([]);
    setInitialPages([]);
    setPreviewPage(null);
    setIsExtracting(true);

    try {
      const buffer = await selectedFile.arrayBuffer();
      const bufferCopy = buffer.slice(0);
      setPdfBytes(bufferCopy);

      const loadingTask = pdfjsLib.getDocument({ data: buffer });
      const pdf = await loadingTask.promise;
      const total = pdf.numPages;
      setExtractProgress({ current: 0, total });

      const extracted = [];
      for (let pageNum = 1; pageNum <= total; pageNum += 1) {
        setExtractProgress({ current: pageNum, total });
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.2 });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("Failed to initialize canvas context");
        }

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        await page.render({ canvasContext: context, viewport }).promise;

        const blob = await new Promise((resolve, reject) => {
          canvas.toBlob((res) => {
            if (!res) {
              reject(new Error(`Failed to render page ${pageNum}`));
              return;
            }
            resolve(res);
          }, "image/png");
        });

        extracted.push({
          id: `page-${pageNum}`,
          originalIndex: pageNum - 1,
          originalPageNumber: pageNum,
          previewUrl: URL.createObjectURL(blob),
        });
      }

      setInitialPages(extracted);
      setPages(extracted);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract PDF pages.");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setPages((prev) => {
        const oldIndex = prev.findIndex((p) => p.id === active.id);
        const newIndex = prev.findIndex((p) => p.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
      setSuccessMsg("");
    }
  };

  const handleDeletePage = (pageId) => {
    setPages((prev) => prev.filter((p) => p.id !== pageId));
    setSuccessMsg("");
  };

  const handleMoveLeft = (index) => {
    if (index <= 0) return;
    setPages((prev) => arrayMove(prev, index, index - 1));
    setSuccessMsg("");
  };

  const handleMoveRight = (index) => {
    setPages((prev) => {
      if (index >= prev.length - 1) return prev;
      return arrayMove(prev, index, index + 1);
    });
    setSuccessMsg("");
  };

  const handleRestoreAll = () => {
    setPages(initialPages);
    setSuccessMsg("");
    setError("");
  };

  const buildEditedPdfBlob = async () => {
    if (!pdfBytes || pages.length === 0) {
      throw new Error("At least 1 page must remain to share a PDF.");
    }
    const srcDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const newDoc = await PDFDocument.create();
    const indices = pages.map((p) => p.originalIndex);
    const copiedPages = await newDoc.copyPages(srcDoc, indices);
    copiedPages.forEach((copied) => newDoc.addPage(copied));
    const outBytes = await newDoc.save();
    return new Blob([outBytes], { type: "application/pdf" });
  };

  const handleDownloadEditedPdf = async () => {
    if (!pdfBytes || pages.length === 0) {
      setError("At least 1 page must remain to download a PDF.");
      return;
    }

    setIsBuilding(true);
    setError("");
    setSuccessMsg("");

    try {
      const srcDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      const newDoc = await PDFDocument.create();

      const indices = pages.map((p) => p.originalIndex);
      const copiedPages = await newDoc.copyPages(srcDoc, indices);
      copiedPages.forEach((copied) => newDoc.addPage(copied));

      const outBytes = await newDoc.save();
      const blob = new Blob([outBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      const baseName = file?.name ? file.name.replace(/\.pdf$/i, "") : "document";
      const link = document.createElement("a");
      link.href = url;
      link.download = `${baseName}-edited.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setSuccessMsg(`Downloaded ${baseName}-edited.pdf (${pages.length} pages).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to build edited PDF.");
    } finally {
      setIsBuilding(false);
    }
  };

  const handleResetFile = () => {
    initialPages.forEach((p) => {
      if (p.previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(p.previewUrl);
      }
    });
    setFile(null);
    setPdfBytes(null);
    setInitialPages([]);
    setPages([]);
    setError("");
    setSuccessMsg("");
    setPreviewPage(null);
  };

  const deletedCount = initialPages.length - pages.length;

  return (
    <>
      <SEO
        title="Remove & Reorder PDF Pages Online Free - ScanX"
        description="Extract PDF pages with instant preview, delete unwanted pages, drag and reorder pages to any position, and download your edited PDF directly in your browser."
        keywords="remove pdf pages, delete pdf pages, reorder pdf pages, organize pdf, extract pdf pages, client side pdf editor"
        canonical="/remove-pages"
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const dropped = e.dataTransfer?.files?.[0];
          if (dropped) extractPdfPages(dropped);
        }}
        className="max-w-5xl mx-auto px-4 py-8"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-3">
            <Scissors size={14} weight="duotone" />
            <span>100% Client-Side • Zero Server Upload</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white">
            Remove & Reorder PDF Pages
          </h1>
          <p className="mt-2 text-white/60 text-sm sm:text-base max-w-xl mx-auto">
            Extract every page with live previews, delete unwanted pages, drag or move any page to any position, and download your custom PDF instantly.
          </p>
        </div>

        {/* Upload Dropzone (shown when no file loaded) */}
        {!file && (
          <UnifiedDropzone
            id="remove-pages-dropzone"
            title="Upload PDF to Extract & Organize Pages"
            subtitle="Runs privately in your browser — no file leaves your device"
            accept=".pdf,application/pdf"
            iconType="file"
            onFileSelect={extractPdfPages}
          />
        )}

        {/* Extracting Progress */}
        {isExtracting && (
          <div className="p-8 rounded-2xl bg-black/60 border border-white/10 text-center space-y-3">
            <SpinnerGap size={36} className="animate-spin text-emerald-400 mx-auto" />
            <p className="text-sm font-medium text-white">
              Extracting page previews ({extractProgress.current} of {extractProgress.total || "?"})...
            </p>
            <p className="text-xs text-white/50">Rendering pages locally in your browser</p>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm flex items-center gap-2">
            <WarningCircle size={20} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Banner */}
        {successMsg && (
          <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle size={20} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Workspace Toolbar & Sortable Page Grid */}
        {file && !isExtracting && initialPages.length > 0 && (
          <div className="space-y-6 mt-4">
            {/* Toolbar */}
            <div className="p-4 rounded-2xl bg-black/70 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3 truncate">
                <FilePdf size={28} weight="duotone" className="text-emerald-400 shrink-0" />
                <div className="truncate">
                  <p className="text-sm font-semibold text-white truncate">{file.name}</p>
                  <p className="text-xs text-white/50">
                    {pages.length} of {initialPages.length} pages kept
                    {deletedCount > 0 ? ` • ${deletedCount} removed` : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRestoreAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white text-xs font-medium transition cursor-pointer"
                >
                  <ArrowCounterClockwise size={15} />
                  <span>Reset / Restore All</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetFile}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 text-xs font-medium transition cursor-pointer"
                >
                  Change PDF
                </button>

                <button
                  type="button"
                  onClick={handleDownloadEditedPdf}
                  disabled={pages.length === 0 || isBuilding}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-semibold text-xs sm:text-sm transition shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  {isBuilding ? (
                    <>
                      <SpinnerGap size={16} className="animate-spin" />
                      <span>Building PDF...</span>
                    </>
                  ) : (
                    <>
                      <DownloadSimple size={16} weight="bold" />
                      <span>Download Edited PDF ({pages.length})</span>
                    </>
                  )}
                </button>

                {pages.length > 0 && (
                  <ShareViaLinkButton
                    getFile={buildEditedPdfBlob}
                    filename={`${file?.name ? file.name.replace(/\.pdf$/i, "") : "document"}-edited.pdf`}
                  />
                )}
              </div>
            </div>

            {/* Empty State if user deleted every page */}
            {pages.length === 0 ? (
              <div className="p-10 rounded-2xl bg-black/60 border border-white/10 text-center space-y-3">
                <p className="text-sm text-white/70">All pages have been removed.</p>
                <button
                  type="button"
                  onClick={handleRestoreAll}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold transition cursor-pointer"
                >
                  <ArrowCounterClockwise size={15} />
                  <span>Restore All Pages</span>
                </button>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext items={pages.map((p) => p.id)} strategy={rectSortingStrategy}>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {pages.map((page, index) => (
                      <SortablePageCard
                        key={page.id}
                        page={page}
                        index={index}
                        total={pages.length}
                        onDelete={handleDeletePage}
                        onMoveLeft={handleMoveLeft}
                        onMoveRight={handleMoveRight}
                        onPreview={setPreviewPage}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        )}

        {/* Fullscreen Page Preview Modal */}
        {previewPage && (
          <div
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPreviewPage(null)}
          >
            <div
              className="relative max-w-2xl w-full max-h-[90vh] bg-[#0b1412] border border-white/15 rounded-2xl p-4 flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-white">
                  Original Page {previewPage.originalPageNumber}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPage(null)}
                  aria-label="Close preview"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="overflow-auto max-h-[75vh] w-full flex justify-center rounded-xl bg-black/50 p-2">
                <img
                  src={previewPage.previewUrl}
                  alt={`Preview Page ${previewPage.originalPageNumber}`}
                  className="max-w-full h-auto rounded bg-white"
                />
              </div>
            </div>
          </div>
        )}

        <PageInfoSection
          aboutTitle="About Remove & Reorder PDF Pages"
          aboutText="Remove & Reorder PDF Pages runs 100% locally inside your browser using Mozilla PDF.js and PDF-Lib. Extract visual thumbnails of every page, delete unnecessary pages, drag or shift pages into any position, and compile your clean PDF without uploading sensitive files to any server."
          howItWorks={[
            "Drop or select any PDF file to extract live page previews instantly.",
            "Click Delete on unwanted pages, or drag and use arrow controls to move pages to any position.",
            "Click Download Edited PDF to save your reorganized document immediately.",
          ]}
          faqs={[
            {
              question: "Is my PDF uploaded to a server?",
              answer: "No. Page extraction, thumbnail rendering, reordering, and PDF assembly happen completely inside your browser memory.",
            },
            {
              question: "Can I undo if I delete a page by mistake?",
              answer: "Yes! Click 'Reset / Restore All' at any time to bring back all original pages and order.",
            },
          ]}
        />
      </div>
    </>
  );
}
