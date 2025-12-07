
import React, { useState, useRef, useEffect } from 'react';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';

interface ImageCropModalProps {
    src: string;
    onSave: (croppedImage: string) => void;
    onClose: () => void;
}

const ASPECT_RATIO = 3 / 4;
const MIN_DIMENSION = 150;

// Helper to create the cropped image
async function getCroppedImg(
  imageSrc: string,
  pixelCrop: Crop,
  rotation = 0
): Promise<string> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return '';
  }

  const rotRad = (rotation * Math.PI) / 180;

  // calculate bounding box of the rotated image
  const { width: bBoxWidth, height: bBoxHeight } = rotateSize(
    image.width,
    image.height,
    rotation
  );

  // set canvas size to match the bounding box
  canvas.width = bBoxWidth;
  canvas.height = bBoxHeight;

  // translate canvas context to a central location to allow rotating and flipping around the center
  ctx.translate(bBoxWidth / 2, bBoxHeight / 2);
  ctx.rotate(rotRad);
  ctx.translate(-image.width / 2, -image.height / 2);

  // draw rotated image
  ctx.drawImage(image, 0, 0);

  // croppedAreaPixels values are bounding box relative
  const data = ctx.getImageData(
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height
  );

  // set canvas width to final desired crop size - this will clear existing context
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  // paste generated rotate image at the top left corner
  ctx.putImageData(data, 0, 0);

  // As Base64 string - High Quality
  return canvas.toDataURL('image/jpeg', 0.98);
}

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous'); 
    image.src = url;
  });

function rotateSize(width: number, height: number, rotation: number) {
  const rotRad = (rotation * Math.PI) / 180;
  return {
    width:
      Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height:
      Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  };
}

const ImageCropModal: React.FC<ImageCropModalProps> = ({ src, onSave, onClose }) => {
    const [crop, setCrop] = useState<Crop>();
    const [rotation, setRotation] = useState(0);
    const imgRef = useRef<HTMLImageElement>(null);

    const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const { width, height } = e.currentTarget;
        centerAspectCrop(width, height);
    };

    function centerAspectCrop(mediaWidth: number, mediaHeight: number) {
        // Automatically select the largest possible 3:4 crop
        const crop = centerCrop(
            makeAspectCrop(
                {
                    unit: '%',
                    width: 100, // Try to take full width
                },
                ASPECT_RATIO,
                mediaWidth,
                mediaHeight
            ),
            mediaWidth,
            mediaHeight
        )
        setCrop(crop)
    }

    const handleSave = async () => {
        if (imgRef.current && crop && crop.width && crop.height) {
             // We need to pass the scale because the displayed image might be scaled down by CSS
             const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
             const scaleY = imgRef.current.naturalHeight / imgRef.current.height;

             const pixelCrop = {
                 x: crop.x * scaleX,
                 y: crop.y * scaleY,
                 width: crop.width * scaleX,
                 height: crop.height * scaleY,
                 unit: 'px'
             } as Crop;

            const croppedImgDataUrl = await getCroppedImg(src, pixelCrop, rotation);
            onSave(croppedImgDataUrl);
        }
    };
    
    // Reset crop when rotation changes to ensure it fits the new bounds
    useEffect(() => {
        if (imgRef.current) {
             const { width, height } = imgRef.current;
             // Simple re-centering logic could be added here if needed, 
             // but react-image-crop handles container resizing well.
             // centerAspectCrop(width, height); 
        }
    }, [rotation]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[80] p-4 animate-fade-in">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Sesuaikan Foto</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 p-1">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div className="flex-grow bg-gray-900 overflow-auto flex items-center justify-center p-4">
                     <ReactCrop
                        crop={crop}
                        onChange={c => setCrop(c)}
                        aspect={ASPECT_RATIO}
                        minWidth={MIN_DIMENSION}
                        className="max-h-[50vh]"
                        style={{ maxWidth: '100%' }}
                    >
                        <img 
                            ref={imgRef}
                            src={src} 
                            onLoad={onImageLoad} 
                            alt="Crop preview" 
                            style={{ 
                                transform: `rotate(${rotation}deg)`, 
                                maxHeight: '50vh', 
                                maxWidth: '100%', 
                                objectFit: 'contain',
                                transition: 'transform 0.3s ease'
                            }}
                        />
                    </ReactCrop>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 space-y-4">
                    <div className="flex justify-center gap-4">
                        <button 
                            onClick={() => setRotation((r) => r - 90)} 
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-gray-200 dark:hover:bg-gray-500 transition shadow-sm" 
                            title="Putar Kiri"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                            </svg>
                            Putar Kiri
                        </button>
                        <button 
                            onClick={() => setRotation((r) => r + 90)} 
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-gray-200 dark:hover:bg-gray-500 transition shadow-sm" 
                            title="Putar Kanan"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
                            </svg>
                            Putar Kanan
                        </button>
                    </div>

                    <div className="flex gap-3 w-full border-t pt-4 dark:border-gray-600">
                        <button type="button" onClick={onClose} className="flex-1 px-4 py-3 rounded-lg text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 dark:bg-gray-600 dark:border-gray-500 dark:text-gray-200 dark:hover:bg-gray-500 font-medium transition">
                            Batal
                        </button>
                        <button type="button" onClick={handleSave} className="flex-1 px-4 py-3 rounded-lg text-white bg-primary-light hover:bg-red-700 font-bold shadow-md transition">
                            Simpan & Gunakan
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageCropModal;
