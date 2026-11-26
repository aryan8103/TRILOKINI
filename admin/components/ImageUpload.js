import { UploadCloud, X, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { uploadImage } from '../api';
import ImageCropperModal from './ImageCropperModal';

export default function ImageUpload({ value, onChange, aspectRatio }) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [imageToCrop, setImageToCrop] = useState(null);
  const [originalFile, setOriginalFile] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }
    try {
      setIsUploading(true);
      setError('');
      const data = await uploadImage(file);
      onChange(data.url || data.imageUrl);
    } catch (err) {
      setError('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full">
      {imageToCrop && (
        <ImageCropperModal imageSrc={imageToCrop} onCropCancel={() => { setImageToCrop(null); setOriginalFile(null); }} onCropDone={() => {}} aspectRatio={aspectRatio} />
      )}
      {value ? (
        <div className="group relative flex w-full items-center justify-center overflow-hidden rounded border border-[var(--border-color)] bg-white" style={{ aspectRatio: aspectRatio || 16 / 9 }}>
          <img src={value} alt="Uploaded preview" className="h-full w-full object-contain" />
          <div className="absolute inset-0 flex items-center justify-center bg-[rgba(37,35,31,0.12)] md:bg-[rgba(37,35,31,0.42)] md:opacity-0 md:transition-opacity md:group-hover:opacity-100">
            <button type="button" onClick={() => onChange('')} className="admin-image-remove absolute right-2 top-2 h-8 w-8" aria-label="Remove uploaded image">
              <X size={18} />
            </button>
          </div>
        </div>
      ) : (
        <div className="relative">
          <input type="file" accept="image/*" onChange={handleFileChange} disabled={isUploading} className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />
          <div className={`admin-upload-surface flex h-full w-full flex-col items-center justify-center gap-3 rounded border border-dashed p-3 text-center ${isUploading ? "is-uploading" : ""}`} style={{ aspectRatio: aspectRatio || 16 / 9 }}>
            {isUploading ? (
              <>
                <Loader2 size={26} className="admin-upload-progress animate-spin" />
                <p className="admin-upload-progress text-sm">Uploading...</p>
              </>
            ) : (
              <>
                <div className="admin-upload-icon">
                  <UploadCloud size={21} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-[var(--foreground)]">Click or drag image to upload</p>
                  <p className="admin-upload-helper mt-1 text-xs">PNG, JPG or WEBP</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {error ? <p className="mt-2 text-sm text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}
