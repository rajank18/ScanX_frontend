import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from './test-utils';

const { mockCopyPages, mockAddPage, mockSave, mockPdfLibLoad, mockPdfLibCreate } = vi.hoisted(() => {
  const mockCopyPages = vi.fn(async (_src, indices) => indices.map((i) => ({ pageIndex: i })));
  const mockAddPage = vi.fn();
  const mockSave = vi.fn(async () => new Uint8Array([37, 80, 68, 70, 45])); // %PDF-
  const mockPdfLibLoad = vi.fn(async () => ({ getPageCount: () => 3 }));
  const mockPdfLibCreate = vi.fn(async () => ({
    copyPages: mockCopyPages,
    addPage: mockAddPage,
    save: mockSave,
  }));
  return { mockCopyPages, mockAddPage, mockSave, mockPdfLibLoad, mockPdfLibCreate };
});

vi.mock('pdfjs-dist/legacy/build/pdf.mjs', () => ({
  GlobalWorkerOptions: { workerSrc: '' },
  getDocument: vi.fn(() => ({
    promise: Promise.resolve({
      numPages: 3,
      getPage: vi.fn(async () => ({
        getViewport: () => ({ width: 300, height: 400 }),
        render: () => ({ promise: Promise.resolve() }),
      })),
    }),
  })),
}));

vi.mock('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url', () => ({
  default: 'mock-worker-url',
}));

vi.mock('pdf-lib', () => ({
  PDFDocument: {
    load: mockPdfLibLoad,
    create: mockPdfLibCreate,
  },
}));

import RemovePdfPages from '../src/pages/RemovePdfPages';
import Home from '../src/pages/Home';

describe('Remove & Reorder PDF Pages Feature', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillRect: vi.fn(),
      clearRect: vi.fn(),
      drawImage: vi.fn(),
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb) =>
      cb(new Blob(['mock-png'], { type: 'image/png' }))
    );
  });

  it('renders heading, dropzone, and informational section initially', () => {
    renderWithProviders(<RemovePdfPages />);
    expect(
      screen.getByRole('heading', { level: 1, name: /remove & reorder pdf pages/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/upload pdf to extract & organize pages/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/about remove & reorder pdf pages/i)).toBeInTheDocument();
  });

  it('extracts PDF pages with previews, supports delete, move, restore, preview modal, and download', async () => {
    renderWithProviders(<RemovePdfPages />);

    const input = document.getElementById('remove-pages-dropzone');
    expect(input).toBeInTheDocument();

    const pdfFile = new File(['%PDF-1.4 dummy'], 'sample-doc.pdf', {
      type: 'application/pdf',
    });
    pdfFile.arrayBuffer = async () => new ArrayBuffer(16);

    fireEvent.change(input, { target: { files: [pdfFile] } });

    // Wait for all 3 pages to extract and display
    await waitFor(() => {
      expect(screen.getByText('Original Page 1')).toBeInTheDocument();
      expect(screen.getByText('Original Page 2')).toBeInTheDocument();
      expect(screen.getByText('Original Page 3')).toBeInTheDocument();
    });

    expect(screen.getByText(/3 of 3 pages kept/i)).toBeInTheDocument();

    // Open preview modal for Page 1
    fireEvent.click(screen.getByAltText('Page 1'));
    expect(screen.getByAltText('Preview Page 1')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /close preview/i }));
    expect(screen.queryByAltText('Preview Page 1')).not.toBeInTheDocument();

    // Delete Page 2
    fireEvent.click(screen.getByRole('button', { name: /delete page 2/i }));
    expect(screen.queryByText('Original Page 2')).not.toBeInTheDocument();
    expect(screen.getByText(/2 of 3 pages kept • 1 removed/i)).toBeInTheDocument();

    // Move Page 3 left (so order becomes Page 3, Page 1 -> original indices [2, 0])
    fireEvent.click(screen.getByRole('button', { name: /move page 3 left/i }));

    // Download Edited PDF and verify pdf-lib received indices [2, 0]
    fireEvent.click(screen.getByRole('button', { name: /download edited pdf \(2\)/i }));

    await waitFor(() => {
      expect(mockPdfLibLoad).toHaveBeenCalledTimes(1);
      expect(mockCopyPages).toHaveBeenCalledWith(expect.anything(), [2, 0]);
      expect(mockAddPage).toHaveBeenCalledTimes(2);
      expect(mockSave).toHaveBeenCalledTimes(1);
      expect(screen.getByText(/downloaded sample-doc-edited\.pdf \(2 pages\)/i)).toBeInTheDocument();
    });

    // Reset / Restore All brings back all 3 pages
    fireEvent.click(screen.getByRole('button', { name: /reset \/ restore all/i }));
    expect(screen.getByText('Original Page 2')).toBeInTheDocument();
    expect(screen.getByText(/3 of 3 pages kept/i)).toBeInTheDocument();
  });

  it('rejects non-PDF files with a clear error message', async () => {
    renderWithProviders(<RemovePdfPages />);
    const input = document.getElementById('remove-pages-dropzone');
    const txtFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });

    fireEvent.change(input, { target: { files: [txtFile] } });
    expect(screen.getByText(/please upload a valid pdf file/i)).toBeInTheDocument();
  });

  it('renders Remove PDF Pages card on Home page', () => {
    renderWithProviders(<Home />);
    const card = screen.getByRole('link', { name: /remove pdf pages/i });
    expect(card).toBeInTheDocument();
    expect(card).toHaveAttribute('href', '/remove-pages');
  });
});
