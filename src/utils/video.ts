import { VideoInfo } from '../store';

export function getVideoInfo(file: File): Promise<VideoInfo> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      resolve({
        name: file.name,
        duration: video.duration,
        fps: 30, // Default fallback, precise FPS is hard to get via HTML5 video
        width: video.videoWidth,
        height: video.videoHeight,
      });
    };
    
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error('Failed to load video metadata'));
    };

    video.src = URL.createObjectURL(file);
  });
}

export async function extractFrames(
  file: File,
  info: VideoInfo,
  frameCount: number,
  onProgress: (progress: number) => void
): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(file);
    video.muted = true;
    video.playsInline = true;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Failed to get canvas context'));
      return;
    }

    // Set canvas size based on video dimensions
    canvas.width = info.width;
    canvas.height = info.height;

    const frames: string[] = [];
    const interval = info.duration / frameCount;
    let currentFrame = 0;

    const seekToNextFrame = () => {
      if (currentFrame >= frameCount) {
        URL.revokeObjectURL(video.src);
        resolve(frames);
        return;
      }
      // seek to the target time
      const targetTime = Math.min(currentFrame * interval, info.duration - 0.01);
      video.currentTime = targetTime;
    };

    video.addEventListener('seeked', () => {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      // We can use JPEG or WebP for faster processing, we use webp for smaller size
      frames.push(canvas.toDataURL('image/webp', 0.8));
      
      onProgress((currentFrame + 1) / frameCount);
      currentFrame++;
      seekToNextFrame();
    });

    video.addEventListener('error', () => {
      reject(new Error('Error processing video frames'));
    });

    // Start extraction
    video.addEventListener('loadeddata', () => {
      seekToNextFrame();
    }, { once: true });
  });
}
