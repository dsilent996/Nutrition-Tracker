
import React, { useRef } from 'react';

interface Props {
  onImageSelected: (base64: string) => void;
  disabled: boolean;
}

const ImageUploader: React.FC<Props> = ({ onImageSelected, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelected(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <div 
        onClick={!disabled ? triggerUpload : undefined}
        className={`
          group relative border-2 border-dashed rounded-3xl p-8 transition-all duration-300 cursor-pointer
          flex flex-col items-center justify-center space-y-4
          ${disabled ? 'bg-gray-50 border-gray-200 cursor-not-allowed' : 'bg-white border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50'}
        `}
      >
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-700">Pilih Foto Piring Nasi</p>
          <p className="text-sm text-gray-500 mt-1">Ambil foto atau upload gambar dari galeri</p>
        </div>
        <button 
          className="bg-emerald-600 text-white px-6 py-2 rounded-full font-medium shadow-md shadow-emerald-200 transition-all hover:bg-emerald-700 active:scale-95"
          disabled={disabled}
        >
          Ambil Gambar
        </button>
      </div>
    </div>
  );
};

export default ImageUploader;
