const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from 'react';
import { Upload, Link, X, Film, Image } from 'lucide-react';

/**
 * Reusable media upload field supporting both file upload and URL input.
 */
export default function MediaUploadField({ label, value, onChange, accept = 'image/*,video/*,.pdf', hint }) {
  const [mode, setMode] = useState('url');
  const [urlInput, setUrlInput] = useState(value || '');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await db.integrations.Core.UploadFile({ file });
    onChange(file_url);
    setUploading(false);
  };

  const handleUrlConfirm = () => {
    onChange(urlInput);
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium font-body" style={{ color: 'var(--deep-driftwood)' }}>{label}</label>}
      {hint && <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>{hint}</p>}

      <div className="flex gap-2 mb-2">
        <button
          type="button"
          onClick={() => setMode('url')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${mode === 'url' ? 'bg-coral text-white' : 'glass'}`}
          style={mode === 'url' ? { background: 'var(--warm-coral)', color: 'white' } : {}}
        >
          <Link size={12} /> URL
        </button>
        <button
          type="button"
          onClick={() => setMode('upload')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${mode === 'upload' ? 'bg-coral text-white' : 'glass'}`}
          style={mode === 'upload' ? { background: 'var(--warm-coral)', color: 'white' } : {}}
        >
          <Upload size={12} /> Upload File
        </button>
      </div>

      {mode === 'url' && (
        <div className="flex gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://vimeo.com/... or https://..."
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none focus:ring-2"
            style={{ background: 'rgba(255,255,255,0.6)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', '--tw-ring-color': 'var(--warm-coral)' }}
            onBlur={handleUrlConfirm}
            onKeyDown={(e) => e.key === 'Enter' && handleUrlConfirm()}
          />
          {urlInput && (
            <button type="button" onClick={() => { setUrlInput(''); onChange(''); }} className="p-2.5 rounded-xl glass">
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {mode === 'upload' && (
        <label className="block border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer hover:border-coral transition-colors"
          style={{ borderColor: 'var(--ocean-mist)' }}>
          <input type="file" accept={accept} onChange={handleFileUpload} className="hidden" />
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--warm-coral)' }} />
              <span className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>Uploading...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload size={24} style={{ color: 'var(--warm-coral)' }} />
              <span className="text-sm font-body font-medium" style={{ color: 'var(--deep-driftwood)' }}>Click to upload</span>
              <span className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>Images, videos, PDFs supported</span>
            </div>
          )}
        </label>
      )}

      {value && value !== urlInput && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-body" style={{ background: 'rgba(214,234,232,0.3)', color: 'var(--deep-driftwood)' }}>
          {value.match(/\.(jpg|jpeg|png|gif|webp)/i) ? <Image size={12} /> : <Film size={12} />}
          <span className="truncate flex-1">{value}</span>
          <button type="button" onClick={() => { onChange(''); setUrlInput(''); }}>
            <X size={12} />
          </button>
        </div>
      )}
    </div>
  );
}