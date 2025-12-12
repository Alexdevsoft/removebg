import React, { useRef, useState } from 'react';
import { Button } from './Button';

interface ImageUploaderProps {
  onImageSelected: (base64: string, mimeType: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecione uma imagem válida (PNG, JPEG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const parts = result.split(',');
      const mimeType = parts[0].split(':')[1].split(';')[0];
      const base64 = parts[1];
      onImageSelected(base64, mimeType);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div
      className={`relative w-full max-w-2xl mx-auto border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${isDragging
          ? 'border-indigo-500 bg-indigo-50 shadow-inner scale-[1.01]'
          : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 bg-white shadow-sm'
        }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex flex-col items-center space-y-4">
        <div className={`p-4 rounded-full transition-colors ${isDragging ? 'bg-white' : 'bg-indigo-50'}`}>
          <svg className={`w-12 h-12 ${isDragging ? 'text-indigo-600' : 'text-indigo-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>

        <div className="space-y-1">
          <p className="text-xl font-semibold text-slate-800">
            Arraste e solte sua imagem aqui
          </p>
          <p className="text-slate-500 text-sm">
            Suporta JPEG, PNG e WEBP
          </p>
        </div>

        <div className="flex items-center gap-3 w-full justify-center">
          <span className="h-px bg-slate-200 flex-1 max-w-[60px]"></span>
          <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">OU</span>
          <span className="h-px bg-slate-200 flex-1 max-w-[60px]"></span>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
        />

        <Button onClick={() => fileInputRef.current?.click()} variant="outline">
          Selecionar do Computador
        </Button>
      </div>
    </div>
  );
};