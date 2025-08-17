'use client';

import { useState } from 'react';
import { Upload, FileText, Merge } from 'lucide-react';
import PDFPreview from '@/components/PDFPreview';
import { mergePDFs } from '@/utils/pdfUtils';

interface PDFFile {
  file: File;
  pages: Set<number>;
  totalPages: number;
}

export default function Home() {
  const [pdf1, setPdf1] = useState<PDFFile | null>(null);
  const [pdf2, setPdf2] = useState<PDFFile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = (file: File, pdfNumber: 1 | 2) => {
    if (file.type !== 'application/pdf') {
      alert('Please select a PDF file');
      return;
    }

    const pdfFile: PDFFile = {
      file,
      pages: new Set(),
      totalPages: 0
    };

    if (pdfNumber === 1) {
      setPdf1(pdfFile);
    } else {
      setPdf2(pdfFile);
    }
  };

  const handlePageSelection = (pdfNumber: 1 | 2, pageNumber: number, selected: boolean) => {
    const setPdf = pdfNumber === 1 ? setPdf1 : setPdf2;
    const pdf = pdfNumber === 1 ? pdf1 : pdf2;

    if (!pdf) return;

    const newPages = new Set(pdf.pages);
    if (selected) {
      newPages.add(pageNumber);
    } else {
      newPages.delete(pageNumber);
    }

    setPdf({
      ...pdf,
      pages: newPages
    });
  };

  const handleUpdateTotalPages = (pdfNumber: 1 | 2, totalPages: number) => {
    const setPdf = pdfNumber === 1 ? setPdf1 : setPdf2;
    const pdf = pdfNumber === 1 ? pdf1 : pdf2;

    if (!pdf) return;

    setPdf({
      ...pdf,
      totalPages
    });
  };

  const handleSelectAllPages = (pdfNumber: 1 | 2, totalPages: number) => {
    const setPdf = pdfNumber === 1 ? setPdf1 : setPdf2;
    const pdf = pdfNumber === 1 ? pdf1 : pdf2;

    if (!pdf) return;

    const allPages = new Set<number>();
    for (let i = 1; i <= totalPages; i++) {
      allPages.add(i);
    }

    setPdf({
      ...pdf,
      pages: allPages
    });
  };

  const handleClearAllPages = (pdfNumber: 1 | 2) => {
    const setPdf = pdfNumber === 1 ? setPdf1 : setPdf2;
    const pdf = pdfNumber === 1 ? pdf1 : pdf2;

    if (!pdf) return;

    setPdf({
      ...pdf,
      pages: new Set<number>()
    });
  };

  const handleMergePDFs = async () => {
    if (!pdf1 || !pdf2 || pdf1.pages.size === 0 || pdf2.pages.size === 0) {
      alert('Please select at least one page from each PDF');
      return;
    }

    setIsProcessing(true);
    try {
      await mergePDFs(pdf1, pdf2);
      // Reset state after successful merge
      setPdf1(null);
      setPdf2(null);
    } catch (error) {
      console.error('Error merging PDFs:', error);
      alert('Error merging PDFs. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl mb-6">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-4">PDF Merger</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Select two PDFs and choose specific pages to merge them into a single document</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
          {/* PDF 1 Upload */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              First PDF Document
            </h2>
            
            {!pdf1 ? (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-300">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Upload className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-gray-700 mb-6 text-lg font-medium">Upload your first PDF document</p>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 1)}
                  className="hidden"
                  id="pdf1-upload"
                />
                <label
                  htmlFor="pdf1-upload"
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl cursor-pointer hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
                >
                  Choose PDF File
                </label>
              </div>
            ) : (
              <PDFPreview
                pdfFile={pdf1}
                pdfNumber={1}
                onPageSelection={handlePageSelection}
                onUpdateTotalPages={handleUpdateTotalPages}
                onSelectAllPages={handleSelectAllPages}
                onClearAllPages={handleClearAllPages}
              />
            )}
          </div>

          {/* PDF 2 Upload */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
                <FileText className="w-5 h-5 text-indigo-600" />
              </div>
              Second PDF Document
            </h2>
            
            {!pdf2 ? (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-300">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Upload className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-gray-700 mb-6 text-lg font-medium">Upload your second PDF document</p>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 2)}
                  className="hidden"
                  id="pdf2-upload"
                />
                <label
                  htmlFor="pdf2-upload"
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl cursor-pointer hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
                >
                  Choose PDF File
                </label>
              </div>
            ) : (
              <PDFPreview
                pdfFile={pdf2}
                pdfNumber={2}
                onPageSelection={handlePageSelection}
                onUpdateTotalPages={handleUpdateTotalPages}
                onSelectAllPages={handleSelectAllPages}
                onClearAllPages={handleClearAllPages}
              />
            )}
          </div>
        </div>

        {/* Merge Button */}
        <div className="text-center">
          <button
            onClick={handleMergePDFs}
            disabled={!pdf1 || !pdf2 || pdf1.pages.size === 0 || pdf2.pages.size === 0 || isProcessing}
            className="inline-flex items-center px-10 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xl font-bold rounded-2xl cursor-pointer hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-2xl hover:shadow-3xl hover:scale-105 disabled:bg-gradient-to-r disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isProcessing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <Merge className="mr-2" />
                Merge & Download PDF
              </>
            )}
          </button>
          
          {pdf1 && pdf2 && (
            <div className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-white/30">
              <p className="text-lg font-medium text-gray-700">
                📄 Selected: <span className="text-blue-600 font-bold">{pdf1.pages.size}</span> pages from first PDF, <span className="text-indigo-600 font-bold">{pdf2.pages.size}</span> pages from second PDF
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
