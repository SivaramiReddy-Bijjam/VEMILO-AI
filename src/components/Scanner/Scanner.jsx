import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, ScanSearch, SwitchCamera } from 'lucide-react';

function cameraMessage(err) {
  switch (err?.name) {
    case 'NotAllowedError': return 'Camera access was blocked. Allow it in your browser’s site settings, or upload a photo instead.';
    case 'NotFoundError': return 'No camera was found on this device. Upload a photo instead.';
    case 'NotReadableError': return 'Another app is using the camera. Close it and try again.';
    default: return 'The camera could not start. It needs HTTPS or localhost. You can upload a photo instead.';
  }
}

export default function Scanner({ onScan, onBack }) {
  const videoRef = useRef(null);
  const [facing, setFacing] = useState('environment');
  const [ready, setReady] = useState(false);
  const [multi, setMulti] = useState(false);
  const [error, setError] = useState('');
  const [shot, setShot] = useState(null); // { blob, url }

  useEffect(() => {
    if (shot) return undefined;
    let cancelled = false;
    let stream;
    setReady(false); setError('');
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) return setError(cameraMessage());
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1280 } }, audio: false });
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
        setReady(true);
        const devices = await navigator.mediaDevices.enumerateDevices();
        setMulti(devices.filter((d) => d.kind === 'videoinput').length > 1);
      } catch (err) { if (!cancelled) setError(cameraMessage(err)); }
    })();
    return () => { cancelled = true; stream?.getTracks().forEach((t) => t.stop()); };
  }, [facing, shot]);

  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot.url); }, [shot]);

  function capture() {
    const v = videoRef.current;
    if (!v?.videoWidth) return;
    const scale = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(v.videoWidth * scale);
    canvas.height = Math.round(v.videoHeight * scale);
    canvas.getContext('2d').drawImage(v, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => blob && setShot({ blob, url: URL.createObjectURL(blob) }), 'image/jpeg', 0.85);
  }

  return (
    <section className="panel" aria-label="Camera scanner">
      <button type="button" className="back-btn" onClick={onBack}><ArrowLeft size={18} /> Back</button>

      {error ? (
        <p className="notice notice--error" role="alert">{error}</p>
      ) : (
        <div className="viewfinder">
          {shot ? <img src={shot.url} alt="Captured photo" /> : <video ref={videoRef} playsInline muted aria-label="Live camera preview" />}
          {!shot && ready && (
            <div className="frame" aria-hidden="true">
              <i className="c c--tl" /><i className="c c--tr" /><i className="c c--bl" /><i className="c c--br" />
              <span className="frame__line" />
            </div>
          )}
        </div>
      )}

      <div className="controls">
        {shot ? (
          <>
            <button type="button" className="btn-ghost" onClick={() => setShot(null)}><RotateCcw size={18} /> Retake</button>
            <button type="button" className="btn-primary btn-primary--auto" onClick={() => onScan(shot.blob)}><ScanSearch size={18} /> Scan this photo</button>
          </>
        ) : (
          <>
            <span className="controls__side" />
            <button type="button" className="shutter" onClick={capture} disabled={!ready} aria-label="Capture photo" />
            {multi ? (
              <button type="button" className="btn-ghost btn-ghost--icon" aria-label="Switch camera"
                      onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}><SwitchCamera size={20} /></button>
            ) : <span className="controls__side" />}
          </>
        )}
      </div>
    </section>
  );
}
