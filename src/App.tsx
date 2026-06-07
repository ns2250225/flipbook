import React from 'react';
import { useStore } from './store';
import { UploadStep } from './components/UploadStep';
import { SettingsStep } from './components/SettingsStep';
import { PreviewStep } from './components/PreviewStep';
import { ExportStep } from './components/ExportStep';
import { BookOpen } from 'lucide-react';

function App() {
  const { step, reset } = useStore();

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-blue-100">
      <header className="border-b sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={reset}
          >
            <BookOpen className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-xl tracking-tight">Flipbook<span className="text-blue-600">.</span></span>
          </div>
          <div className="text-sm text-gray-500 font-medium bg-gray-100 px-3 py-1 rounded-full">
            100% 本地处理
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto pb-20">
        {step === 'upload' && <UploadStep />}
        {step === 'settings' && <SettingsStep />}
        {step === 'preview' && <PreviewStep />}
        {step === 'export' && <ExportStep />}
      </main>
    </div>
  );
}

export default App;
