import { useRef, useState, useCallback, useEffect } from 'react';

interface CameraScreenProps {
  onCapture: (imageData: string) => void;
}

export function CameraScreen({ onCapture }: CameraScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 2560 },
          height: { ideal: 1920 },
        },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          setCameraReady(true);
        };
      }
    } catch {
      setCameraError(true);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    stream?.getTracks().forEach((t) => t.stop());
    onCapture(dataUrl);
  }, [stream, onCapture]);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        stream?.getTracks().forEach((t) => t.stop());
        onCapture(dataUrl);
      };
      reader.readAsDataURL(file);
    },
    [stream, onCapture]
  );

  return (
    <div className="screen camera-screen">
      {!cameraError ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="camera-viewfinder"
          />
          <div className="camera-overlay">
            <p className="camera-prompt">Show me your cookbooks</p>
            <div className="camera-controls">
              <button
                className="btn btn-primary btn-capture"
                onClick={capturePhoto}
                disabled={!cameraReady}
              >
                Snap Shelf
              </button>
              <button
                className="btn btn-ghost btn-upload"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload photo instead
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="camera-fallback">
          <div className="camera-fallback-content">
            <div className="camera-icon">📷</div>
            <h2>Camera not available</h2>
            <p>Upload a photo of your cookbook shelf instead</p>
            <button
              className="btn btn-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose Photo
            </button>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />
    </div>
  );
}
