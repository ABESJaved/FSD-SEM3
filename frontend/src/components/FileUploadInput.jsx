import { useState, useRef } from 'react';
import { Upload, Loader2, X } from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../api/client';
import { useToast } from '../context/ToastContext';

export function FileUploadInput({ label = 'Image', value, onChange, placeholder = 'https://... or upload a file' }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);
  const toast = useToast();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const { data } = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(data.data.url);
      toast.success('Image uploaded successfully');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to upload image'));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-300">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="input-field flex-1"
        />
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#2b3b4a] bg-[#18232d] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:border-[#16A34A]/60 hover:text-white disabled:opacity-50"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="rounded-lg border border-[#2b3b4a] p-2.5 text-slate-400 hover:text-white"
              aria-label="Clear image"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      {value && (
        <div className="mt-2 flex items-center gap-3">
          <img
            src={resolveAssetUrl(value)}
            alt="Preview"
            className="h-12 w-12 rounded-lg border border-[#2b3b4a] bg-[#0e161d] object-cover"
          />
          <span className="truncate text-xs text-slate-400">{value}</span>
        </div>
      )}
    </div>
  );
}
