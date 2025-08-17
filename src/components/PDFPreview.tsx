'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Square, SquareCheck } from 'lucide-react';

const PDFDocument = dynamic(
  () => import('react-pdf').then((mod) => {
    if (typeof window !== 'undefined') {
      const { pdfjs } = mod;
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
    }
    
    return mod.Document;
  }),
  { 
    ssr: false,
    loading: () => <div className="flex justify-center p-4">Loading PDF...</div>
  }
);

const PDFPage = dynamic(
  () => import('react-pdf').then((mod) => mod.Page),
  { ssr: false }
);

interface PDFFile {
  file: File;
  pages: Set<number>;
  totalPages: number;
}

interface PDFPreviewProps {
  pdfFile: PDFFile;
  pdfNumber: 1 | 2;
  onPageSelection: (pdfNumber: 1 | 2, pageNumber: number, selected: boolean) => void;
  onUpdateTotalPages: (pdfNumber: 1 | 2, totalPages: number) => void;
  onSelectAllPages: (pdfNumber: 1 | 2, totalPages: number) => void;
  onClearAllPages: (pdfNumber: 1 | 2) => void;
}

export default function PDFPreview({
  pdfFile,
  pdfNumber,
  onPageSelection,
  onUpdateTotalPages,
  onSelectAllPages,
  onClearAllPages
}: PDFPreviewProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [fileUrl, setFileUrl] = useState<string>('');

  useEffect(() => {
    const url = URL.createObjectURL(pdfFile.file);
    setFileUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [pdfFile.file]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    onUpdateTotalPages(pdfNumber, numPages);
  };

  const togglePageSelection = (pageNumber: number) => {
    const isSelected = pdfFile.pages.has(pageNumber);
    onPageSelection(pdfNumber, pageNumber, !isSelected);
  };

  const selectAllPages = () => {
    onSelectAllPages(pdfNumber, numPages);
  };

  const deselectAllPages = () => {
    onClearAllPages(pdfNumber);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {pdfFile.file.name} ({numPages} pages)
        </p>
        <div className="flex gap-2">
          <button
            onClick={selectAllPages}
            className="px-4 py-2 text-sm bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-md hover:shadow-lg font-medium"
          >
            Select All
          </button>
          <button
            onClick={deselectAllPages}
            className="px-4 py-2 text-sm bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-md hover:shadow-lg font-medium"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-xl p-6 bg-gradient-to-br from-gray-50 to-white shadow-inner">
        <PDFDocument
          file={fileUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          className="flex flex-col items-center"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {Array.from(new Array(numPages), (_, index) => {
              const pageNumber = index + 1;
              const isSelected = pdfFile.pages.has(pageNumber);
              
              return (
                <div
                  key={`page_${pageNumber}`}
                  className={`relative border-2 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                    isSelected
                      ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg'
                      : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                  }`}
                  onClick={() => togglePageSelection(pageNumber)}
                >
                  <div className="relative">
                    <PDFPage
                      pageNumber={pageNumber}
                      width={120}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      className="mx-auto"
                    />
                    
                    <div className="absolute top-2 right-2">
                      {isSelected ? (
                        <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
                          <SquareCheck className="w-4 h-4 text-white" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 bg-white border-2 border-gray-300 rounded-full flex items-center justify-center shadow-md">
                          <Square className="w-3 h-3 text-gray-400" />
                        </div>
                      )}
                    </div>
                    
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent text-white text-sm font-medium text-center py-2">
                      Page {pageNumber}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </PDFDocument>
      </div>

      <div className="text-sm text-gray-600">
        Selected pages: {pdfFile.pages.size} of {numPages}
      </div>
    </div>
  );
}