import React, { useCallback, useRef, useState } from 'react';
import { Upload, FileSpreadsheet, X, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FileUploadProps {
  onFileUpload: (file: File) => Promise<void>;
  uploadedFile: { name: string; size: number } | null;
  isUploading: boolean;
  error: string | null;
  onClear: () => void;
}

export function FileUpload({ onFileUpload, uploadedFile, isUploading, error, onClear }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onFileUpload(file);
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await onFileUpload(file);
    }
  }, [onFileUpload]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (uploadedFile) {
    return (
      <div className="glass-strong rounded-2xl p-8 glow animate-fadeIn">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center">
              <FileSpreadsheet className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{uploadedFile.name}</h3>
              <p className="text-white/60 text-sm">{formatFileSize(uploadedFile.size)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-emerald-400">
              <Check className="w-5 h-5" />
              <span className="text-sm font-medium">Uploaded</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClear}
              className="text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative cursor-pointer rounded-2xl border-2 border-dashed p-12
          transition-all duration-300 ease-out
          ${isDragOver 
            ? 'border-white/50 bg-white/10 scale-[1.02]' 
            : 'border-white/20 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.05]'
          }
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          className="hidden"
        />
        
        <div className="flex flex-col items-center gap-4">
          <div className={`
            w-20 h-20 rounded-2xl flex items-center justify-center
            transition-all duration-300
            ${isDragOver ? 'bg-white/20 scale-110' : 'bg-white/5'}
          `}>
            {isUploading ? (
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            ) : (
              <Upload className={`
                w-10 h-10 transition-all duration-300
                ${isDragOver ? 'text-white' : 'text-white/60'}
              `} />
            )}
          </div>
          
          <div className="text-center space-y-2">
            <p className="text-lg font-medium text-white">
              {isUploading ? 'Uploading...' : 'Drag & drop your Excel file'}
            </p>
            <p className="text-white/50 text-sm">
              or <span className="text-white/70 underline underline-offset-4">click to browse</span> (.xlsx, .xls, .csv)
            </p>
          </div>
          
          <p className="text-white/40 text-xs">Maximum file size: 50MB</p>
        </div>

        {/* Glow effect on drag over */}
        {isDragOver && (
          <div className="absolute inset-0 rounded-2xl bg-white/5 animate-pulse pointer-events-none" />
        )}
      </div>

      {error && (
        <div className="glass rounded-xl p-4 border-red-500/30 bg-red-500/10">
          <p className="text-red-400 text-sm text-center">{error}</p>
        </div>
      )}
    </div>
  );
}
