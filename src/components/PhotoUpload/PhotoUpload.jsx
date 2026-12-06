import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ImagePlus, ScanSearch, X } from 'lucide-react';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB = 8;

export default function PhotoUpload({ onScan, onBack }) {
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function pick(f) {
    setError('');
    if (!f) return;
    if (!TYPES.includes(f.type)) return setError('Use a JPG, PNG, or WebP image.');
    if (f.size > MAX_MB * 1024 * 1024) return setError(`That image is over ${MAX_MB} MB. Choose a smaller one.`);
    setFile(f);
  }

  return (
    <section className="panel" aria-label="Upload a photo">
      <button type="button" className="back-btn" onClick={onBack}><ArrowLeft size={18} /> Back</button>

      {preview ? (
        <div className="viewfinder">
          <img src={preview} alt="Selected photo preview" />
          <button type="button" className="remove-btn" onClick={() => setFile(null)} aria-label="Remove image"><X size={18} /></button>
        </div>
      ) : (
        <button type="button" className={`drop ${over ? 'drop--over' : ''}`} onClick={() => input.current.click()}
                onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
                onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}>
          <ImagePlus size={36} aria-hidden="true" />
          <strong>Drop a photo here, or tap to choose</strong>
          <span>JPG, PNG, or WebP, up to {MAX_MB} MB</span>
        </button>
      )}
      <input ref={input} type="file" accept={TYPES.join(',')} hidden onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />

      {error && <p className="notice notice--error" role="alert">{error}</p>}

      <div className="controls">
        <button type="button" className="btn-primary btn-primary--auto" disabled={!file} onClick={() => onScan(file)}>
          <ScanSearch size={18} /> Scan image
        </button>
      </div>
    </section>
  );
}
