import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Home from './pages/Home.jsx'
import Scan from './pages/Scan.jsx'
import Compressor from './pages/Compressor.jsx'
import PdfMerge from './pages/PdfMerge.jsx'
import Convertor from './pages/Convertor.jsx'
import UltimateViewer from './pages/UltimateViewer.jsx'
import ImageToPdf from './pages/convertor/ImageToPdf.jsx'
import WordToPdf from './pages/convertor/WordToPdf.jsx'
import PdfToWord from './pages/convertor/PdfToWord.jsx'
import PdfToImage from './pages/convertor/PdfToImage.jsx'
import PdfToText from './pages/convertor/PdfToText.jsx'
import JpgToPng from './pages/convertor/JpgToPng.jsx'
import PngToJpg from './pages/convertor/PngToJpg.jsx'
import ExcelToPdf from './pages/convertor/ExcelToPdf.jsx'
import PdfToExcel from './pages/convertor/PdfToExcel.jsx'
import ColabToPdf from './pages/convertor/ColabToPdf.jsx'
import Redact from './pages/Redact.jsx'
import FileShare from './pages/FileShare.jsx'
import MetadataRemover from './pages/MetadataRemover.jsx'
import RemovePdfPages from './pages/RemovePdfPages.jsx'
import PdfLockUnlock from './pages/PdfLockUnlock.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'scan', element: <Scan /> },
      { path: 'doc-enhancer', element: <Scan /> },
      { path: 'compress', element: <Compressor /> },
      { path: 'pdf-compress', element: <Compressor /> },
      { path: 'image-compress', element: <Compressor /> },
      { path: 'merge-pdf', element: <PdfMerge /> },
      { path: 'convertor', element: <Convertor /> },
      { path: 'viewer', element: <UltimateViewer /> },
      { path: 'colab-to-pdf', element: <ColabToPdf /> },
      { path: 'redact', element: <Redact /> },
      { path: 'share', element: <FileShare /> },
      { path: 'share/:shareId', element: <FileShare /> },
      { path: 'metadata-remover', element: <MetadataRemover /> },
      { path: 'remove-pages', element: <RemovePdfPages /> },
      { path: 'pdf-lock', element: <PdfLockUnlock /> },
      { path: 'pdf-unlock', element: <PdfLockUnlock /> },
      { path: 'convertor/image-to-pdf', element: <ImageToPdf /> },
      { path: 'convertor/word-to-pdf', element: <WordToPdf /> },
      { path: 'convertor/pdf-to-word', element: <PdfToWord /> },
      { path: 'convertor/pdf-to-images', element: <PdfToImage /> },
      { path: 'convertor/pdf-to-text', element: <PdfToText /> },
      { path: 'convertor/jpg-to-png', element: <JpgToPng /> },
      { path: 'convertor/png-to-jpg', element: <PngToJpg /> },
      { path: 'convertor/excel-to-pdf', element: <ExcelToPdf /> },
      { path: 'convertor/pdf-to-excel', element: <PdfToExcel /> },
      { path: 'convertor/colab-to-pdf', element: <ColabToPdf /> },
    ],
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <RouterProvider router={router} />
    </HelmetProvider>
  </StrictMode>,
)
