import React, { useState } from 'react';
import { useStore } from '../store';
import { generatePDF, generateZip, downloadBlob } from '../utils/export';
import { FileDown, Archive, FileText, ArrowLeft, Image as ImageIcon } from 'lucide-react';

export const ExportStep: React.FC = () => {
  const { frames, config, setStep } = useStore();
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleExportPDF = async () => {
    setIsExporting(true);
    setProgress(0);
    try {
      const pdfBytes = await generatePDF(frames, config, setProgress);
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      downloadBlob(blob, 'flipbook.pdf');
    } catch (err) {
      console.error(err);
      alert('PDF 导出失败');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      const blob = await generateZip(frames);
      downloadBlob(blob, 'frames.zip');
    } catch (err) {
      console.error(err);
      alert('ZIP 导出失败');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8 flex items-center gap-4">
        <button
          onClick={() => setStep('preview')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-3xl font-bold mb-2">导出文件</h2>
          <p className="text-gray-500">下载用于打印的 PDF 文件或单页图片。</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border-2 rounded-3xl p-8 hover:border-blue-500 transition-colors flex flex-col h-full bg-white shadow-sm hover:shadow-md">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold mb-2">导出打印 PDF</h3>
          <p className="text-gray-500 mb-8 flex-1">
            自动排版为 A4 纸张，每页包含一张居中的图像、裁切辅助线和页码，直接打印即可制作手翻书。
          </p>
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="w-full bg-black text-white py-3 rounded-full font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            {isExporting && progress > 0 ? `生成中 ${Math.round(progress * 100)}%` : '下载 PDF'}
          </button>
        </div>

        <div className="border-2 rounded-3xl p-8 hover:border-blue-500 transition-colors flex flex-col h-full bg-white shadow-sm hover:shadow-md">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
            <Archive className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold mb-2">导出图片 ZIP</h3>
          <p className="text-gray-500 mb-8 flex-1">
            将每一页导出为单独的图片打包下载，适合二次编辑或分享。
          </p>
          <button
            onClick={handleExportZip}
            disabled={isExporting}
            className="w-full bg-gray-100 text-black py-3 rounded-full font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            下载 ZIP
          </button>
        </div>
      </div>
    </div>
  );
};
