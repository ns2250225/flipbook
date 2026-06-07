import React, { useCallback, useState } from 'react';
import { useStore } from '../store';
import { getVideoInfo } from '../utils/video';
import { UploadCloud, FileVideo } from 'lucide-react';

export const UploadStep: React.FC = () => {
  const { setVideo } = useStore();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('video/')) {
      setError('请上传视频文件 (MP4, MOV, WEBM, AVI, MKV)');
      return;
    }
    setError(null);
    try {
      const info = await getVideoInfo(file);
      setVideo(file, info);
    } catch (err) {
      setError('视频解析失败，请尝试其他视频');
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">
          一键生成你的专属<span className="text-blue-600">手翻书</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-xl mx-auto">
          上传视频 → 浏览器本地处理 → 自动生成手翻书 → 导出打印 PDF。<br/>
          100%本地处理，视频永远不离开你的设备。
        </p>
      </div>

      <div
        className={`w-full max-w-2xl border-2 border-dashed rounded-2xl p-12 transition-all duration-200 flex flex-col items-center justify-center cursor-pointer
          ${isDragging ? 'border-blue-500 bg-blue-50/50 scale-[1.02]' : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => document.getElementById('video-upload')?.click()}
      >
        <div className="bg-blue-100 p-4 rounded-full mb-4">
          <UploadCloud className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-xl font-semibold mb-2">点击或拖拽视频至此处</h3>
        <p className="text-gray-500 text-sm mb-6">支持 MP4, MOV, WEBM, AVI, MKV 格式</p>
        
        <input
          id="video-upload"
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
        <button className="bg-black text-white px-6 py-2.5 rounded-full font-medium hover:bg-gray-800 transition-colors flex items-center gap-2">
          <FileVideo className="w-4 h-4" />
          选择视频
        </button>
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm">
          {error}
        </div>
      )}
    </div>
  );
};
