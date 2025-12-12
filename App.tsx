import React, { useState, useCallback, useMemo } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { Spinner } from './components/Spinner';
import { removeBackgroundImage } from './services/removeBgService';
import { AppMode, EditMode } from './types';

const base64ToFile = (base64: string, mimeType: string, filename: string): File => {
  const arr = base64.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || mimeType;
  const bstr = atob(arr[1] || base64);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
};


function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.UPLOAD);
  const [originalImage, setOriginalImage] = useState<{ base64: string; mimeType: string } | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<EditMode>(EditMode.REMOVE_BG);
  const [replacePrompt, setReplacePrompt] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = useCallback((base64: string, mimeType: string) => {
    setOriginalImage({ base64, mimeType });
    setMode(AppMode.PREVIEW);
    setResultImage(null);
    setError(null);
  }, []);

  const handleProcess = async () => {
    if (!originalImage) return;

    if (editMode === EditMode.REPLACE_BG) {
      setError("A funcionalidade de 'Trocar Fundo' não é suportada pela API atual (Remove.bg). Por favor, selecione 'Remover Fundo'.");
      return;
    }

    setMode(AppMode.PROCESSING);
    setError(null);

    try {
      const imageFile = base64ToFile(
        originalImage.base64,
        originalImage.mimeType,
        `upload-${Date.now()}`
      );

      const imageUrl = await removeBackgroundImage(imageFile);
      setResultImage(imageUrl);
      setMode(AppMode.RESULT);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Ocorreu um erro ao processar a imagem. Tente novamente.");
      setMode(AppMode.PREVIEW);
    }
  };

  const handleReset = () => {
    setMode(AppMode.UPLOAD);
    setOriginalImage(null);
    setResultImage(null);
    setReplacePrompt('');
    setError(null);
    if (resultImage) {
      URL.revokeObjectURL(resultImage);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `removebg-result-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  };

  const originalImageUrl = useMemo(() => {
    if (originalImage) {
      return `data:${originalImage.mimeType};base64,${originalImage.base64}`;
    }
    return null;
  }, [originalImage]);


  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-grow flex flex-col items-center p-4 sm:p-8">

        <div className="text-center max-w-2xl mb-8 space-y-2">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 tracking-tight">
            Remova Fundos <br />
            <span className="text-indigo-600">em Segundos</span>
          </h2>
          <p className="text-slate-500 text-lg">
            Carregue sua imagem e use a API do Remove.bg.
          </p>
        </div>

        {mode === AppMode.UPLOAD && (
          <div className="w-full animate-fade-in-up">
            <ImageUploader onImageSelected={handleImageSelected} />
          </div>
        )}

        {error && (
          <div className="w-full max-w-2xl mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r shadow-sm">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {(mode === AppMode.PREVIEW || mode === AppMode.PROCESSING) && originalImageUrl && originalImage && (
          <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col md:flex-row animate-fade-in">
            <div className="w-full md:w-1/2 bg-slate-100 p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-200 relative">
              <img
                src={originalImageUrl}
                alt="Original"
                className="max-h-[400px] w-auto object-contain rounded shadow-sm"
              />
              <div className="absolute top-4 left-4 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                Original
              </div>
            </div>

            <div className="w-full md:w-1/2 p-6 flex flex-col">
              <div className="flex-grow space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">Escolha uma ação</h3>
                  <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-lg">
                    <button
                      disabled
                      className={`py-2 px-4 rounded-md text-sm font-medium transition-all bg-white text-indigo-600 shadow-sm opacity-50 cursor-not-allowed`}
                    >
                      Remover Fundo (Padrão)
                    </button>
                    <button
                      disabled
                      className={`py-2 px-4 rounded-md text-sm font-medium transition-all text-slate-600 opacity-50 cursor-not-allowed`}
                    >
                      Trocar Fundo (Indisponível)
                    </button>
                  </div>
                </div>

                <p className="text-slate-500 text-sm bg-slate-50 p-4 rounded-lg border border-slate-100">
                  A API do Remove.bg irá processar a imagem e tornar o fundo transparente.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex gap-3">
                <Button variant="ghost" onClick={handleReset} disabled={mode === AppMode.PROCESSING}>
                  Cancelar
                </Button>
                {mode === AppMode.PROCESSING ? (
                  <div className="flex-1 flex justify-center">
                    <Button disabled className="w-full">
                      <Spinner className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                      Processando...
                    </Button>
                  </div>
                ) : (
                  <Button onClick={handleProcess} className="flex-1">
                    Processar Imagem
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {mode === AppMode.RESULT && resultImage && originalImage && (
          <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col md:flex-row animate-fade-in">

            <div className="w-full md:w-1/2 bg-slate-100 p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-200 relative">
              <img
                src={originalImageUrl || ''}
                alt="Original"
                className="max-h-[400px] w-auto object-contain rounded shadow-sm"
              />
              <div className="absolute top-4 left-4 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                Original
              </div>
            </div>

            <div className="w-full md:w-1/2 bg-slate-100 p-6 flex items-center justify-center relative">
              <img
                src={resultImage}
                alt="Resultado"
                className="max-h-[400px] w-auto object-contain rounded shadow-sm bg-repeat"
                style={{ backgroundImage: `url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgdmlld0JveD0iMCAwIDIwIDIwIj4KICA8cmVjdCB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNjY2NjY2MiLz4KICA8cmVjdCB4PSIxMCIgeD0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2NjY2NjY2MiLz4KICA8cmVjdCB5PSIxMCIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZmZmZmZmIi8+CiAgPHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmZmZmZmYiLz4KPC9zdmc+')` }}
              />
              <div className="absolute top-4 left-4 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                Resultado
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-sm border-t border-slate-200 flex justify-center gap-4">
              <Button variant="ghost" onClick={handleReset}>
                Processar Nova Imagem
              </Button>
              <Button onClick={handleDownload}>
                Download Resultado
              </Button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
