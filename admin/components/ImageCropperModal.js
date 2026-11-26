import React, { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import getCroppedImg from "../utils/cropImage";

export default function ImageCropperModal({ imageSrc, onCropDone, onCropCancel, aspectRatio }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const onCropComplete = useCallback((_croppedArea, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleSave = async () => {
    if (!croppedAreaPixels) return;
    try {
      setIsProcessing(true);
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
      onCropDone(croppedBlob);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="admin-cropper-backdrop">
      <div className="admin-cropper-panel">
        <div className="admin-cropper-header">
          <h3>Crop image</h3>
          <button onClick={onCropCancel} className="admin-modal-close" aria-label="Close image cropper" disabled={isProcessing}>
            <X size={20} />
          </button>
        </div>

        <div className="admin-cropper-canvas relative w-full bg-black">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspectRatio}
            onCropChange={setCrop}
            onCropComplete={onCropComplete}
            onZoomChange={setZoom}
            objectFit="contain"
          />
        </div>

        <div className="flex flex-col gap-6 p-6">
          <div className="flex items-center gap-4">
            <ZoomOut size={20} className="text-[var(--text-muted)]" />
            <input
              type="range"
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              aria-label="Zoom"
              onChange={(e) => setZoom(Number(e.target.value))}
              className="admin-cropper-zoom"
            />
            <ZoomIn size={20} className="text-[var(--text-muted)]" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onCropCancel} className="admin-btn-ghost" disabled={isProcessing}>Cancel</button>
            <button type="button" onClick={handleSave} disabled={isProcessing} className="admin-btn-primary">
              {isProcessing ? "Processing..." : "Crop & upload"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
