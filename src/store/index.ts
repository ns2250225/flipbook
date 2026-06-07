import { create } from 'zustand';

export interface VideoInfo {
  name: string;
  duration: number;
  fps: number;
  width: number;
  height: number;
}

export interface Config {
  frameCount: number | 'custom';
  customFrameCount: number;
  crop: 'original' | 'square' | 'portrait' | 'landscape';
  scale: 'fit' | 'fill' | 'stretch';
  colorMode: 'color' | 'grayscale' | 'blackwhite';
  pageSize: 'mini' | 'pocket' | 'a6' | 'custom';
  customSize: { width: number; height: number }; // in mm
}

export interface AppState {
  step: 'upload' | 'settings' | 'processing' | 'preview' | 'export';
  videoFile: File | null;
  videoInfo: VideoInfo | null;
  frames: string[];
  config: Config;
  
  setStep: (step: AppState['step']) => void;
  setVideo: (file: File, info: VideoInfo) => void;
  setFrames: (frames: string[]) => void;
  updateConfig: (config: Partial<Config>) => void;
  reset: () => void;
}

const defaultConfig: Config = {
  frameCount: 48,
  customFrameCount: 50,
  crop: 'original',
  scale: 'fit',
  colorMode: 'color',
  pageSize: 'a6',
  customSize: { width: 105, height: 148 },
};

export const useStore = create<AppState>((set) => ({
  step: 'upload',
  videoFile: null,
  videoInfo: null,
  frames: [],
  config: defaultConfig,

  setStep: (step) => set({ step }),
  setVideo: (videoFile, videoInfo) => set({ videoFile, videoInfo, step: 'settings' }),
  setFrames: (frames) => set({ frames }),
  updateConfig: (partial) => set((state) => ({ config: { ...state.config, ...partial } })),
  reset: () => set({ step: 'upload', videoFile: null, videoInfo: null, frames: [], config: defaultConfig }),
}));
