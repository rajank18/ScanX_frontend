import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from './test-utils';
import Redact from '../src/pages/Redact';
import FileShare from '../src/pages/FileShare';
import MetadataRemover from '../src/pages/MetadataRemover';
import Home from '../src/pages/Home';
import ShareViaLinkButton from '../src/components/ShareViaLinkButton';
import PdfLockUnlock from '../src/pages/PdfLockUnlock';
import * as apiModule from '../src/lib/api';

describe('New Distinct Features Suite', () => {
  describe('Smart PII Redactor Page', () => {
    it('renders heading, PII detection options, and custom keywords input', () => {
      renderWithProviders(<Redact />);
      expect(screen.getByRole('heading', { level: 1, name: /smart pii redactor/i })).toBeInTheDocument();
      expect(screen.getByText(/aadhaar card numbers/i)).toBeInTheDocument();
      expect(screen.getByText(/pan card numbers/i)).toBeInTheDocument();
      expect(screen.getByText(/email addresses/i)).toBeInTheDocument();
      expect(screen.getByText(/phone numbers/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/john doe, secret project/i)).toBeInTheDocument();
    });

    it('handles file selection and enables the redact action button', async () => {
      renderWithProviders(<Redact />);
      const fileInput = document.getElementById('redact-dropzone');
      expect(fileInput).toBeInTheDocument();

      const testFile = new File(['sample content with aadhaar 2345 6789 0123'], 'id_card.pdf', {
        type: 'application/pdf',
      });
      fireEvent.change(fileInput, { target: { files: [testFile] } });

      expect(screen.getByText('id_card.pdf')).toBeInTheDocument();
      const redactButton = screen.getByRole('button', { name: /redact & sanitize document/i });
      expect(redactButton).toBeInTheDocument();
      expect(redactButton).not.toBeDisabled();
    });
  });

  describe('Zero-Hassle File Sharer Page', () => {
    it('renders 100MB limit banner, title, and expiration selectors', () => {
      renderWithProviders(<FileShare />);
      expect(screen.getByRole('heading', { level: 1, name: /zero-hassle file sharer/i })).toBeInTheDocument();
      expect(screen.getByText(/100mb limit/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /24 hours/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /1 hour/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /7 days/i })).toBeInTheDocument();
    });

    it('handles file selection and allows switching link expiration', () => {
      renderWithProviders(<FileShare />);
      const fileInput = document.getElementById('fileshare-dropzone');
      expect(fileInput).toBeInTheDocument();

      const testFile = new File(['binary payload'], 'project_archive.zip', {
        type: 'application/zip',
      });
      fireEvent.change(fileInput, { target: { files: [testFile] } });

      expect(screen.getByText('project_archive.zip')).toBeInTheDocument();
      const oneHourBtn = screen.getByRole('button', { name: /1 hour/i });
      fireEvent.click(oneHourBtn);

      const generateBtn = screen.getByRole('button', { name: /generate instant share link/i });
      expect(generateBtn).toBeInTheDocument();
      expect(generateBtn).not.toBeDisabled();
    });

    it('supports selecting multiple files at once and removing individual files', () => {
      renderWithProviders(<FileShare />);
      const fileInput = document.getElementById('fileshare-dropzone');
      expect(fileInput).toHaveAttribute('multiple');

      const fileA = new File(['aaa'], 'doc1.pdf', { type: 'application/pdf' });
      const fileB = new File(['bbb'], 'photo.png', { type: 'image/png' });
      fireEvent.change(fileInput, { target: { files: [fileA, fileB] } });

      expect(screen.getByText('doc1.pdf')).toBeInTheDocument();
      expect(screen.getByText('photo.png')).toBeInTheDocument();
      expect(screen.getByText(/2 files selected/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /remove doc1\.pdf/i }));
      expect(screen.queryByText('doc1.pdf')).not.toBeInTheDocument();
      expect(screen.getByText('photo.png')).toBeInTheDocument();
    });

    it('creates a QR code when Create QR Code is clicked after link generation', async () => {
      const apiSpy = vi.spyOn(apiModule, 'apiFetch').mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          shareId: 'abc123',
          originalName: 'sample.pdf',
          size: 1024,
          expiresAt: new Date(Date.now() + 86400000).toISOString(),
          downloadUrl: '/share/download/abc123',
        }),
      });

      renderWithProviders(<FileShare />);
      const fileInput = document.getElementById('fileshare-dropzone');
      const testFile = new File(['pdf'], 'sample.pdf', { type: 'application/pdf' });
      fireEvent.change(fileInput, { target: { files: [testFile] } });

      fireEvent.click(screen.getByRole('button', { name: /generate instant share link/i }));

      const qrBtn = await screen.findByRole('button', { name: /create qr code/i });
      fireEvent.click(qrBtn);

      await waitFor(() => {
        expect(screen.getByLabelText(/share link qr code/i)).toBeInTheDocument();
      });

      apiSpy.mockRestore();
    });
  });

  describe('ShareViaLinkButton Component', () => {
    it('uploads output directly and displays share link with QR toggle', async () => {
      const apiSpy = vi.spyOn(apiModule, 'apiFetch').mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          shareId: 'xyz789',
          originalName: 'output.txt',
          size: 12,
          expiresAt: new Date(Date.now() + 86400000).toISOString(),
          downloadUrl: '/share/download/xyz789',
        }),
      });

      renderWithProviders(<ShareViaLinkButton text="hello world" filename="output.txt" />);
      fireEvent.click(screen.getByRole('button', { name: /share via link/i }));

      const input = await screen.findByDisplayValue(/\/share\/xyz789$/);
      expect(input).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /^qr$/i }));
      await waitFor(() => {
        expect(screen.getByLabelText(/share link qr code/i)).toBeInTheDocument();
      });

      apiSpy.mockRestore();
    });
  });

  describe('Metadata & AI Tag Remover Page', () => {
    it('renders heading and upload dropzone', () => {
      renderWithProviders(<MetadataRemover />);
      expect(screen.getByRole('heading', { level: 1, name: /metadata & ai tag remover/i })).toBeInTheDocument();
      expect(screen.getByText(/upload pdf or image to anonymize/i)).toBeInTheDocument();
    });

    it('handles file selection and displays strip metadata action button', async () => {
      renderWithProviders(<MetadataRemover />);
      const fileInput = document.getElementById('metadata-dropzone');
      expect(fileInput).toBeInTheDocument();

      const testImage = new File(['image bytes'], 'ai_render.png', {
        type: 'image/png',
      });
      fireEvent.change(fileInput, { target: { files: [testImage] } });

      expect(screen.getByText('ai_render.png')).toBeInTheDocument();
      const stripBtn = screen.getByRole('button', { name: /strip all metadata & anonymize file/i });
      expect(stripBtn).toBeInTheDocument();
      expect(stripBtn).not.toBeDisabled();
    });
  });

  describe('Home Page Feature Discovery', () => {
    it('renders the 3 new distinct feature cards on the homepage grid', () => {
      renderWithProviders(<Home />);
      expect(screen.getByRole('link', { name: /pii redactor/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /file sharer/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /metadata & ai stripper/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /lock \/ unlock pdf/i })).toBeInTheDocument();
    });
  });

  describe('PDF Lock & Unlock Page', () => {
    it('switches between Lock and Unlock modes and validates matching passwords', async () => {
      renderWithProviders(<PdfLockUnlock />);
      expect(screen.getByRole('heading', { level: 1, name: /pdf password lock & unlock/i })).toBeInTheDocument();

      const fileInput = document.getElementById('pdf-security-dropzone');
      const pdfFile = new File(['%PDF-1.4'], 'secret.pdf', { type: 'application/pdf' });
      fireEvent.change(fileInput, { target: { files: [pdfFile] } });

      fireEvent.change(screen.getByLabelText(/set pdf password/i), { target: { value: 'pass1' } });
      fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'pass2' } });
      fireEvent.click(screen.getByRole('button', { name: /lock pdf with password/i }));

      expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /^unlock pdf$/i }));
      expect(screen.getByLabelText(/current pdf password/i)).toBeInTheDocument();
      expect(screen.queryByLabelText(/confirm password/i)).not.toBeInTheDocument();
    });
  });
});
