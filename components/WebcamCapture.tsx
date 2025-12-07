
import React, { useRef, useEffect, useCallback, useState } from 'react';

interface WebcamCaptureProps {
    onCapture: (imageSrc: string) => void;
    onCancel: () => void;
}

const WebcamCapture: React.FC<WebcamCaptureProps> = ({ onCapture, onCancel }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
    const [error, setError] = useState<string>('');
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isSwitching, setIsSwitching] = useState(false);

    const stopStream = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    };

    const startWebcam = useCallback(async () => {
        stopStream();
        setError('');
        setIsSwitching(true);
        try {
            const constraints = {
                video: {
                    facingMode: facingMode,
                    width: { ideal: 1920 }, // Request High Resolution
                    height: { ideal: 1080 }
                }
            };
            
            const newStream = await navigator.mediaDevices.getUserMedia(constraints);
            setStream(newStream);
            if (videoRef.current) {
                videoRef.current.srcObject = newStream;
            }
        } catch (err) {
            console.error("Error accessing webcam:", err);
            setError("Tidak dapat mengakses kamera. Pastikan izin diberikan.");
        } finally {
            setIsSwitching(false);
        }
    }, [facingMode]);
    
    useEffect(() => {
        startWebcam();
        return () => {
            stopStream();
        };
    }, [startWebcam]);

    const handleCapture = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas) {
            const context = canvas.getContext('2d');
            if (context) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                
                // Mirror effect ONLY for user-facing camera
                if (facingMode === 'user') {
                    context.translate(canvas.width, 0);
                    context.scale(-1, 1);
                }
                
                context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                const dataUrl = canvas.toDataURL('image/jpeg', 1.0); // Maximum quality
                setCapturedImage(dataUrl);
            }
        }
    };

    const handleRetake = () => {
        setCapturedImage(null);
    };

    const handleConfirm = () => {
        if (capturedImage) {
            onCapture(capturedImage);
        }
    };

    const switchCamera = () => {
        setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    };

    return (
        <div className="flex flex-col items-center w-full bg-black rounded-xl overflow-hidden shadow-2xl h-[500px] relative">
            {error ? (
                <div className="flex flex-col items-center justify-center h-full text-white p-6 text-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <p className="text-lg font-medium mb-2">Akses Kamera Ditolak</p>
                    <p className="text-sm text-gray-400 mb-6">{error}</p>
                    <button onClick={onCancel} className="px-6 py-2 bg-gray-700 rounded-full hover:bg-gray-600 transition">
                        Tutup
                    </button>
                </div>
            ) : !capturedImage ? (
                <>
                    {/* Live Viewfinder */}
                    <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
                        <video 
                            ref={videoRef} 
                            autoPlay 
                            playsInline 
                            muted
                            className={`absolute min-w-full min-h-full object-cover transition-opacity duration-300 ${isSwitching ? 'opacity-0' : 'opacity-100'} ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                        ></video>
                        
                        {/* Grid Overlay for Composition */}
                        <div className="absolute inset-0 pointer-events-none opacity-30">
                             <div className="w-full h-full border border-white/20 grid grid-cols-3 grid-rows-3">
                                <div className="border-r border-b border-white/20"></div>
                                <div className="border-r border-b border-white/20"></div>
                                <div className="border-b border-white/20"></div>
                                <div className="border-r border-b border-white/20"></div>
                                <div className="border-r border-b border-white/20"></div>
                                <div className="border-b border-white/20"></div>
                                <div className="border-r border-white/20"></div>
                                <div className="border-r border-white/20"></div>
                                <div></div>
                             </div>
                        </div>

                        {/* Top Controls */}
                        <div className="absolute top-4 right-4 z-10">
                            <button onClick={onCancel} className="bg-black/40 text-white p-2 rounded-full hover:bg-black/60 transition backdrop-blur-md">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Bottom Controls Bar */}
                    <div className="absolute bottom-0 w-full h-24 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-center space-x-12 z-20 pb-4">
                        <div className="w-12"></div> {/* Spacer to center the shutter button */}
                        
                        <button 
                            onClick={handleCapture} 
                            className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center hover:scale-105 transition-transform active:scale-95 shadow-lg bg-white/20 backdrop-blur-sm"
                            aria-label="Ambil Foto"
                        >
                            <div className="w-12 h-12 bg-white rounded-full"></div>
                        </button>

                        <button 
                            onClick={switchCamera} 
                            className="w-12 h-12 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition backdrop-blur-md"
                            title="Ganti Kamera"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </button>
                    </div>
                </>
            ) : (
                <div className="relative w-full h-full flex flex-col bg-black">
                    <img src={capturedImage} alt="Captured" className="flex-1 object-contain w-full h-full" />
                    <div className="bg-white dark:bg-gray-800 p-4 flex gap-4">
                         <button 
                            onClick={handleRetake} 
                            className="flex-1 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg font-bold hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                        >
                            Ulangi Foto
                        </button>
                        <button 
                            onClick={handleConfirm} 
                            className="flex-1 py-3 bg-primary-light text-white rounded-lg font-bold hover:bg-red-600 transition shadow-lg flex justify-center items-center"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Gunakan Foto
                        </button>
                    </div>
                </div>
            )}
            <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
    );
};

export default WebcamCapture;
