import { PDFDocument } from 'pdf-lib';
import { saveAs } from 'file-saver';

interface PDFFile {
  file: File;
  pages: Set<number>;
  totalPages: number;
}

export async function mergePDFs(pdf1: PDFFile, pdf2: PDFFile): Promise<void> {
  try {
    const mergedPdf = await PDFDocument.create();

    const pdf1ArrayBuffer = await pdf1.file.arrayBuffer();
    const pdf1Doc = await PDFDocument.load(pdf1ArrayBuffer);

    const pdf2ArrayBuffer = await pdf2.file.arrayBuffer();
    const pdf2Doc = await PDFDocument.load(pdf2ArrayBuffer);

    const pdf1SelectedPages = Array.from(pdf1.pages).sort((a, b) => a - b);
    const pdf2SelectedPages = Array.from(pdf2.pages).sort((a, b) => a - b);

    for (const pageNumber of pdf1SelectedPages) {
      const [copiedPage] = await mergedPdf.copyPages(pdf1Doc, [pageNumber - 1]);
      mergedPdf.addPage(copiedPage);
    }

    for (const pageNumber of pdf2SelectedPages) {
      const [copiedPage] = await mergedPdf.copyPages(pdf2Doc, [pageNumber - 1]);
      mergedPdf.addPage(copiedPage);
    }

    const mergedPdfBytes = await mergedPdf.save();

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `merged-pdf-${timestamp}.pdf`;

    const blob = new Blob([new Uint8Array(mergedPdfBytes)], { type: 'application/pdf' });
    saveAs(blob, fileName);
  } catch (error) {
    console.error('Error merging PDFs:', error);
    throw new Error('Failed to merge PDFs');
  }
}