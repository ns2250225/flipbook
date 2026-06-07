import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { Play, Pause, FastForward, SkipBack, SkipForward, Download, Hand } from 'lucide-react';

export const PreviewStep: React.FC = () => {
  const { frames, setStep } = useStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const playRef = useRef<number>();
  const imagesRef = useRef<HTMLImageElement[]>([]);

  // Drag state for manual flipping
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragStartIdx = useRef(0);

  useEffect(() => {
    // Preload images
    const loadImages = async () => {
      const loadedImages = await Promise.all(
        frames.map((src) => {
          return new Promise<HTMLImageElement>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.src = src;
          });
        })
      );
      imagesRef.current = loadedImages;
      renderFrame(0);
    };
    loadImages();
  }, [frames]);

  const renderFrame = (index: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const img = imagesRef.current[index];
    if (canvas && ctx && img) {
      // Scale canvas to fit container but keep aspect ratio
      const containerW = canvas.parentElement?.clientWidth || 800;
      const containerH = 400; // fixed max height for preview
      
      // Calculate scale considering we need some padding for the "book thickness" effect
      const maxOffset = 20; 
      const scale = Math.min((containerW - maxOffset) / img.width, (containerH - maxOffset) / img.height);
      
      const imgW = img.width * scale;
      const imgH = img.height * scale;
      
      canvas.width = imgW + maxOffset;
      canvas.height = imgH + maxOffset;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw stack (thickness of book based on remaining pages)
      const pagesLeft = frames.length - index - 1;
      const stackSize = Math.min(pagesLeft, 20); // visual thickness up to 20 pages
      
      ctx.fillStyle = '#f8f9fa';
      ctx.strokeStyle = '#e9ecef';
      ctx.lineWidth = 1;
      
      for (let i = stackSize; i > 0; i--) {
        const offset = i * 1; // 1px offset per page
        ctx.fillRect(offset, offset, imgW, imgH);
        ctx.strokeRect(offset, offset, imgW, imgH);
      }
      
      // Draw the main current image on top
      ctx.drawImage(img, 0, 0, imgW, imgH);
      
      // Draw binding shadow on the left edge
      const gradient = ctx.createLinearGradient(0, 0, 30, 0);
      gradient.addColorStop(0, 'rgba(0,0,0,0.5)');
      gradient.addColorStop(0.5, 'rgba(0,0,0,0.1)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 30, imgH);

      // Add a slight shadow on the right edge to simulate paper curl when dragging
      if (isDragging) {
        const rightGradient = ctx.createLinearGradient(imgW - 40, 0, imgW, 0);
        rightGradient.addColorStop(0, 'rgba(255,255,255,0)');
        rightGradient.addColorStop(1, 'rgba(0,0,0,0.15)');
        ctx.fillStyle = rightGradient;
        ctx.fillRect(imgW - 40, 0, 40, imgH);
      }
      
      // Draw page number
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.beginPath();
      ctx.roundRect(imgW - 70, imgH - 40, 60, 30, 8);
      ctx.fill();
      ctx.fillStyle = 'white';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${index + 1}/${frames.length}`, imgW - 40, imgH - 25);
    }
  };

  useEffect(() => {
    if (isPlaying) {
      const fps = 15 * speed; // Base fps
      const interval = 1000 / fps;
      let lastTime = performance.now();

      const loop = (time: number) => {
        if (time - lastTime >= interval) {
          setCurrentIndex((prev) => {
            const next = (prev + 1) % frames.length;
            renderFrame(next);
            return next;
          });
          lastTime = time;
        }
        playRef.current = requestAnimationFrame(loop);
      };
      playRef.current = requestAnimationFrame(loop);
    } else {
      if (playRef.current) cancelAnimationFrame(playRef.current);
    }
    return () => {
      if (playRef.current) cancelAnimationFrame(playRef.current);
    };
  }, [isPlaying, frames.length, speed]);

  useEffect(() => {
    if (!isPlaying) {
      renderFrame(currentIndex);
    }
  }, [currentIndex, isPlaying, isDragging]);

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsPlaying(false);
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    dragStartX.current = clientX;
    dragStartIdx.current = currentIndex;
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const diff = clientX - dragStartX.current;
    
    // Drag left to go forward (like flipping pages from right to left)
    // 5 pixels = 1 frame
    const frameDiff = Math.floor(-diff / 5);
    let newIndex = dragStartIdx.current + frameDiff;
    newIndex = Math.max(0, Math.min(frames.length - 1, newIndex));
    
    if (newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold mb-2">手翻书预览</h2>
          <p className="text-gray-500">共 {frames.length} 页，滑动或播放预览效果。</p>
        </div>
        <button
          onClick={() => setStep('export')}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-full font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          去导出
        </button>
      </div>

      <div className="bg-gray-100 rounded-3xl p-8 flex flex-col items-center">
        <div className="flex items-center gap-2 text-gray-500 mb-4 bg-white px-4 py-2 rounded-full shadow-sm">
          <Hand className="w-4 h-4" />
          <span className="text-sm font-medium">在画面上左右拖拽，体验真实快速翻书效果</span>
        </div>
        
        <div className="w-full flex justify-center mb-8 min-h-[400px] items-center">
          <canvas 
            ref={canvasRef} 
            className="shadow-2xl rounded-sm bg-transparent cursor-grab active:cursor-grabbing touch-none select-none" 
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
            onTouchCancel={handlePointerUp}
          />
        </div>

        <div className="w-full max-w-xl bg-white p-4 rounded-2xl shadow-sm border flex flex-col gap-4">
          <input
            type="range"
            min="0"
            max={frames.length - 1}
            value={currentIndex}
            onChange={(e) => {
              setIsPlaying(false);
              setCurrentIndex(parseInt(e.target.value));
            }}
            className="w-full cursor-pointer"
          />
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500 font-medium w-12">
              {currentIndex + 1} / {frames.length}
            </span>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentIndex((p) => Math.max(0, p - 1));
                }}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <SkipBack className="w-5 h-5" />
              </button>
              
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
              </button>
              
              <button 
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentIndex((p) => Math.min(frames.length - 1, p + 1));
                }}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <SkipForward className="w-5 h-5" />
              </button>
            </div>
            
            <button 
              onClick={() => setSpeed((s) => s === 1 ? 2 : s === 2 ? 0.5 : 1)}
              className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full hover:bg-gray-200 transition-colors w-16"
            >
              {speed}x
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
