import React, { useState } from 'react';
import { useStore } from '../store';
import { extractFrames } from '../utils/video';
import { processFrame, deduplicateFrames } from '../utils/image';
import { Settings, Play, Image as ImageIcon, Layout, Printer, ArrowRight } from 'lucide-react';

export const SettingsStep: React.FC = () => {
  const { videoFile, videoInfo, config, updateConfig, setFrames, setStep } = useStore();
  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!videoInfo || !videoFile) return null;

  const handleExtract = async () => {
    setIsExtracting(true);
    setProgress(0);
    try {
      const actualFrameCount = config.frameCount === 'custom' ? config.customFrameCount : config.frameCount;
      // 1. Extract frames
      let frames = await extractFrames(videoFile, videoInfo, actualFrameCount as number, (p) => {
        setProgress(p * 0.5); // Extraction is 50%
      });
      
      // 2. Deduplicate
      frames = await deduplicateFrames(frames);
      setProgress(0.7);

      // 3. Process colors if needed
      if (config.colorMode !== 'color') {
        const processedFrames = [];
        for (let i = 0; i < frames.length; i++) {
          processedFrames.push(await processFrame(frames[i], config));
          setProgress(0.7 + (0.3 * (i / frames.length)));
        }
        frames = processedFrames;
      }
      
      setFrames(frames);
      setStep('preview');
    } catch (err) {
      console.error(err);
      alert('处理失败，请重试');
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">参数设置</h2>
        <p className="text-gray-500">配置手翻书的页面尺寸、数量和样式。</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Video Info */}
        <div className="col-span-1 md:col-span-3 bg-gray-50 p-6 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center">
              <Play className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">{videoInfo.name}</h3>
              <p className="text-sm text-gray-500">
                {videoInfo.duration.toFixed(1)}s • {videoInfo.width}x{videoInfo.height}
              </p>
            </div>
          </div>
          <div className="text-right text-sm text-gray-500">
            预计生成 <strong className="text-black text-lg">{config.frameCount === 'custom' ? config.customFrameCount : config.frameCount}</strong> 页
          </div>
        </div>

        {/* Settings Form */}
        <div className="space-y-6">
          <div className="bg-white border rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Layout className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold">抽帧设置</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">生成页数</label>
                <select
                  className="w-full border rounded-lg p-2 text-sm"
                  value={config.frameCount}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateConfig({ frameCount: val === 'custom' ? 'custom' : parseInt(val) });
                  }}
                >
                  <option value={24}>24页 (适合短视频)</option>
                  <option value={48}>48页 (标准)</option>
                  <option value={60}>60页 (流畅)</option>
                  <option value={100}>100页 (丝滑)</option>
                  <option value="custom">自定义页数</option>
                </select>
                {config.frameCount === 'custom' && (
                  <div className="mt-3 flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="500"
                      className="flex-1 border rounded-lg p-2 text-sm"
                      placeholder="请输入自定义页数 (1-500)"
                      value={config.customFrameCount}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        if (!isNaN(val)) {
                          updateConfig({ customFrameCount: val });
                        }
                      }}
                    />
                    <span className="text-sm text-gray-500">页</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <ImageIcon className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold">图像处理</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">色彩模式</label>
                <select
                  className="w-full border rounded-lg p-2 text-sm"
                  value={config.colorMode}
                  onChange={(e) => updateConfig({ colorMode: e.target.value as any })}
                >
                  <option value="color">彩色 (Color)</option>
                  <option value="grayscale">灰度 (Grayscale)</option>
                  <option value="blackwhite">纯黑白 (B&W)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">缩放模式</label>
                <select
                  className="w-full border rounded-lg p-2 text-sm"
                  value={config.scale}
                  onChange={(e) => updateConfig({ scale: e.target.value as any })}
                >
                  <option value="fit">适应 (Fit)</option>
                  <option value="fill">填充 (Fill)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Printer className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold">纸张尺寸</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">手翻书大小</label>
                <select
                  className="w-full border rounded-lg p-2 text-sm"
                  value={config.pageSize}
                  onChange={(e) => updateConfig({ pageSize: e.target.value as any })}
                >
                  <option value="mini">Mini (5x8 cm)</option>
                  <option value="pocket">Pocket (7x10 cm)</option>
                  <option value="a6">A6 (10.5x14.8 cm)</option>
                  <option value="custom">自定义尺寸</option>
                </select>
                {config.pageSize === 'custom' && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1 relative">
                      <input
                        type="number"
                        min="10"
                        max="200"
                        className="w-full border rounded-lg p-2 pr-8 text-sm"
                        value={config.customSize.width}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val)) {
                            updateConfig({ customSize: { ...config.customSize, width: val } });
                          }
                        }}
                      />
                      <span className="absolute right-2 top-2 text-gray-400 text-sm">宽</span>
                    </div>
                    <span className="text-gray-400">×</span>
                    <div className="flex-1 relative">
                      <input
                        type="number"
                        min="10"
                        max="200"
                        className="w-full border rounded-lg p-2 pr-8 text-sm"
                        value={config.customSize.height}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val)) {
                            updateConfig({ customSize: { ...config.customSize, height: val } });
                          }
                        }}
                      />
                      <span className="absolute right-2 top-2 text-gray-400 text-sm">高</span>
                    </div>
                    <span className="text-sm text-gray-500">mm</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleExtract}
          disabled={isExtracting}
          className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          {isExtracting ? (
            <>处理中 {Math.round(progress * 100)}%...</>
          ) : (
            <>
              开始生成
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
