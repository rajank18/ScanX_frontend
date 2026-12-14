import { useEffect } from "react";
import { Link } from "react-router-dom";

import SEO from "@/components/SEO";
import { apiFetch } from "@/lib/api";
import {
  ArrowsLeftRight,
  MagicWand,
  FileMagnifyingGlass,
  FileArchive,
  Files,
  FileCode,
  ShieldCheck,
  ShareNetwork,
  Eraser,
  Scissors,
  FilePdf,
  Image as ImageIcon,
  SquaresFour,
  LockKey,
} from "@phosphor-icons/react";
import PageInfoSection from "@/components/PageInfoSection";
import MicroSlats from "@/components/ui/MicroSlats";

function FeatureCard({ to, title, subtitle, icon }) {
  return (
    <Link
      to={to}
      className="no-slat-effect group relative w-full rounded-xl p-3.5 flex items-center gap-3.5 border border-white/15 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-emerald-500/20 bg-black cursor-pointer select-none"
      style={{ backgroundColor: "#000000" }}
      aria-label={title}
    >
      <div className="w-11 h-11 rounded-xl bg-white/10 group-hover:bg-white/15 group-hover:scale-105 transition-all duration-300 flex items-center justify-center border border-white/80 shadow-sm shrink-0">
        {icon}
      </div>
      <div className="min-w-0 flex-1 text-left">
        <div className="text-sm sm:text-base font-semibold tracking-wide text-white transition-colors truncate">
          {title}
        </div>
        {subtitle && (
          <div className="text-xs text-white/60 mt-0.5 truncate">
            {subtitle}
          </div>
        )}
      </div>
    </Link>
  );
}

const TOOL_GROUPS = [
  {
    name: "PDF & Image",
    icon: <FilePdf size={20} weight="duotone" className="text-emerald-400" />,
    secondaryIcon: <ImageIcon size={20} weight="duotone" className="text-emerald-400" />,
    spanClass: "lg:col-span-2",
    gridClass: "grid grid-cols-1 sm:grid-cols-2 gap-3",
    items: [
      {
        to: "/scan",
        title: "Doc Enhancer",
        subtitle: "Photo → Clean PDF/PNG",
        icon: <MagicWand size={24} weight="duotone" className="text-white" />,
      },
      {
        to: "/compress",
        title: "Compressor",
        subtitle: "Compress PDF & Images",
        icon: <FileArchive size={24} weight="duotone" className="text-white" />,
      },
      {
        to: "/merge-pdf",
        title: "Merge PDFs",
        subtitle: "Combine multiple PDFs",
        icon: <Files size={24} weight="duotone" className="text-white" />,
      },
      {
        to: "/remove-pages",
        title: "Remove PDF Pages",
        subtitle: "Delete & reorder pages",
        icon: <Scissors size={24} weight="duotone" className="text-white" />,
      },
      {
        to: "/metadata-remover",
        title: "Metadata & AI Stripper",
        subtitle: "Purge EXIF, GPS & AI tags",
        icon: <Eraser size={24} weight="duotone" className="text-white" />,
      },
      {
        to: "/redact",
        title: "PII Redactor",
        subtitle: "Mask Aadhaar, PAN & PII",
        icon: <ShieldCheck size={24} weight="duotone" className="text-white" />,
      },
      {
        to: "/pdf-lock",
        title: "Lock / Unlock PDF",
        subtitle: "Encrypt or decrypt PDFs",
        icon: <LockKey size={24} weight="duotone" className="text-white" />,
      },
    ],
  },
  {
    name: "Others",
    icon: <SquaresFour size={20} weight="duotone" className="text-emerald-400" />,
    spanClass: "lg:col-span-1",
    gridClass: "grid grid-cols-1 gap-3",
    items: [
      {
        to: "/convertor",
        title: "Ultimate Converter",
        subtitle: "All file conversions",
        icon: <ArrowsLeftRight size={24} weight="duotone" className="text-white" />,
      },
      {
        to: "/viewer",
        title: "Ultimate Viewer",
        subtitle: "View PDF/DOCX/Excel",
        icon: <FileMagnifyingGlass size={24} weight="duotone" className="text-white" />,
      },
      {
        to: "/colab-to-pdf",
        title: "Colab Link to PDF",
        subtitle: "Google Colab Link → PDF",
        icon: <FileCode size={24} weight="duotone" className="text-white" />,
      },
      {
        to: "/share",
        title: "File Sharer (100MB)",
        subtitle: "Direct link, zero hassle",
        icon: <ShareNetwork size={24} weight="duotone" className="text-white" />,
      },
    ],
  },
];

export default function Home() {
  useEffect(() => {
    // Silently wake up Render backend on homepage visit to reduce cold-start latency
    apiFetch("/health").catch(() => {});
  }, []);

  return (
    <>
      <SEO
        title="ScanX — Fast & Private PDF, Image & Document Toolkit"
        description="ScanX offers fast, private tools for PDF conversion, page removal, OCR scanning, PII redaction, compression, and direct file sharing."
        keywords="scanx, pdf converter, remove pdf pages, ocr scanner, pii redactor, pdf compression, merge pdf, metadata remover"
        canonical="/"
      />

      {/* MicroSlats Background for Homepage only */}
      <div className="fixed inset-0 w-full h-full z-0 pointer-events-none">
        <MicroSlats
          preset="swell"
          color="#10b981"
          glintColor="#ffffff"
          backgroundColor="#071311"
          slatWidth={10}
          slatHeight={25}
          gap={3}
          roundness={0.75}
          interactive
          cursorStrength={1}
          cursorSize={40}
          swirl={0}
          trail={1.4}
          lean={0}
          intro
          scale={1.5}
          speed={0.6}
          direction={250}
          chop={0.55}
          stretch={0}
          glint={0.7}
          contrast={1.25}
          perspective={0.55}
          fog={0.55}
          introDuration={1.5}
          paused={false}
        />
      </div>

      <div className="w-full relative z-10">
        <div className="text-center mb-6 md:mb-12">
          <h1 className="text-2xl md:text-5xl font-bold tracking-tight">ScanX Toolkit</h1>
          <p className="mt-2 md:mt-3 text-white/70 text-sm md:text-base">Fast, private, mobile-first utilities for PDF & image conversion</p>
        </div>

        {/* PDF & Image (2-col panel on desktop) + Others (1-col panel on desktop), stacked on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 md:gap-6 items-start">
          {TOOL_GROUPS.map((group) => (
            <section
              key={group.name}
              aria-label={`${group.name} tools`}
              className={`${group.spanClass} rounded-2xl border border-white/15 bg-black/70 backdrop-blur-md p-4 sm:p-5 flex flex-col gap-3 shadow-2xl`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  {group.icon}
                  {group.secondaryIcon}
                  <h2 className="text-base sm:text-lg font-bold tracking-wide text-white">
                    {group.name}
                  </h2>
                </div>
                <span className="text-xs font-medium text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  {group.items.length}
                </span>
              </div>

              <div className={group.gridClass}>
                {group.items.map((item) => (
                  <FeatureCard key={item.to} {...item} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <PageInfoSection
          aboutTitle="About ScanX Toolkit"
          aboutText="ScanX Toolkit is a free online platform for document processing, including conversion, OCR scanning, compression, PDF merging, and file viewing. Every tool runs in a simple browser workflow so users can quickly upload, process, and download files without installing desktop software."
          howItWorks={[
            "Choose a feature like converter, scanner, compressor, merger, or viewer.",
            "Upload your document or image in the supported format.",
            "Run the process and download the output file instantly.",
          ]}
          faqs={[
            {
              question: "Is ScanX Toolkit free to use?",
              answer: "Yes, all core tools on ScanX Toolkit are available for free in the browser.",
            },
            {
              question: "Which file types are supported?",
              answer: "You can work with popular formats like PDF, JPG, PNG, DOCX, XLSX, and more depending on the selected feature.",
            },
            {
              question: "Do I need to install anything?",
              answer: "No installation is required. You can use all features directly online.",
            },
          ]}
        />
      </div>
    </>
  )
};

