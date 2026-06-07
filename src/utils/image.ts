import pixelmatch from 'pixelmatch';
import { Config } from '../store';

// Helper to convert dataURL to ImageData
function dataURLToImageData(dataUrl: string): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('No ctx');
      ctx.drawImage(img, 0, 0);
      resolve(ctx.getImageData(0, 0, img.width, img.height));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

// Deduplicate using pixelmatch
export async function deduplicateFrames(frames: string[], threshold = 0.1): Promise<string[]> {
  if (frames.length === 0) return [];
  
  const result: string[] = [frames[0]];
  let prevImageData = await dataURLToImageData(frames[0]);
  
  for (let i = 1; i < frames.length; i++) {
    const currImageData = await dataURLToImageData(frames[i]);
    const diff = pixelmatch(
      prevImageData.data,
      currImageData.data,
      null,
      prevImageData.width,
      prevImageData.height,
      { threshold }
    );
    
    const diffRatio = diff / (prevImageData.width * prevImageData.height);
    
    // If the difference is significant, keep the frame
    if (diffRatio > 0.01) { // 1% difference
      result.push(frames[i]);
      prevImageData = currImageData;
    }
  }
  
  return result;
}

export async function processFrame(dataUrl: string, config: Config): Promise<string> {
  if (config.colorMode === 'color') return dataUrl;
  
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('No ctx');
      
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Luminance
        const v = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        
        if (config.colorMode === 'grayscale') {
          data[i] = data[i + 1] = data[i + 2] = v;
        } else if (config.colorMode === 'blackwhite') {
          const threshold = 128;
          const bw = v > threshold ? 255 : 0;
          data[i] = data[i + 1] = data[i + 2] = bw;
        }
      }
      
      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/webp', 0.8));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}
