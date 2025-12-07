import React, { useState, useCallback } from 'react';
import { useData } from '../App';

interface ImportMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type ParsedData = Record<string, any>;
type ImportResult = { succeeded: number; failed: number; errors: string[] };

const ImportMemberModal: React.FC<ImportMemberModalProps> = ({ isOpen, onClose }) => {
    const { importMembers } = useData();
    const [file, setFile] = useState<File | null>(null);
    const [parsedData, setParsedData] = useState<ParsedData[]>([]);
    const [headers, setHeaders] = useState<string[]>([]);
    const [error, setError] = useState<string>('');
    const [step, setStep] = useState(1); // 1: upload, 2: preview, 3: result
    const [importResult, setImportResult] = useState<ImportResult | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    
    const requiredHeaders = ['nik', 'kk', 'name', 'dusun', 'rt'];
    const optionalHeaders = ['birthPlace', 'birthDate', 'gender', 'address', 'phone', 'pokok', 'wajib'];

    const resetState = () => {
        setFile(null);
        setParsedData([]);
        setHeaders([]);
        setError('');
        setStep(1);
        setImportResult(null);
        setIsProcessing(false);
    };

    const handleClose = () => {
        resetState();
        onClose();
    };

    const parseCSV = (csvText: string): { headers: string[], data: ParsedData[] } => {
        const lines = csvText.split(/\r\n|\n/).filter(line => line.trim() !== '');
        if (lines.length < 2) throw new Error("File CSV kosong atau hanya berisi header.");

        const rawHeaders = lines[0].split(',').map(h => h.trim().toLowerCase());
        const data = lines.slice(1).map(line => {
            const values = line.split(',');
            return rawHeaders.reduce((obj, header, index) => {
                obj[header] = values[index]?.trim() || '';
                return obj;
            }, {} as ParsedData);
        });
        return { headers: rawHeaders, data };
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (selectedFile.type !== 'text/csv') {
                setError('Format file tidak valid. Harap unggah file .csv');
                return;
            }
            setFile(selectedFile);
            setError('');
            
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const result = event.target?.result as string;
                    const { headers: parsedHeaders, data } = parseCSV(result);
                    
                    const missingHeaders = requiredHeaders.filter(h => !parsedHeaders.includes(h));
                    if (missingHeaders.length > 0) {
                        setError(`Header kolom wajib tidak ditemukan di file CSV: ${missingHeaders.join(', ')}`);
                        return;
                    }

                    setHeaders(parsedHeaders);
                    setParsedData(data);
                    setStep(2);
                } catch (err: any) {
                    setError(`Gagal memproses file: ${err.message}`);
                }
            };
            reader.readAsText(selectedFile);
        }
    };
    
    const handleConfirmImport = async () => {
        if (parsedData.length === 0) return;
        setIsProcessing(true);
        const result = await importMembers(parsedData);
        setImportResult(result);
        setIsProcessing(false);
        setStep(3);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <h2 className="text-2xl font-bold mb-4">Import Anggota dari CSV</h2>
                
                {/* Step 1: Upload */}
                {step === 1 && (
                     <div className="flex-grow flex flex-col items-center justify-center border-2 border-dashed dark:border-gray-600 rounded-lg p-8">
                        <input type="file" id="csv-upload" className="hidden" accept=".csv" onChange={handleFileChange} />
                        <label htmlFor="csv-upload" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-md cursor-pointer">
                            Pilih File CSV
                        </label>
                        {error && <p className="text-red-500 mt-4">{error}</p>}
                        <div className="mt-6 text-sm text-gray-500 dark:text-gray-400 text-left">
                            <p className="font-semibold">Format File CSV:</p>
                            <ul className="list-disc list-inside">
                                <li>Kolom wajib: <code className="text-xs bg-gray-200 dark:bg-gray-600 p-1 rounded">{requiredHeaders.join(', ')}</code></li>
                                <li>Kolom opsional: <code className="text-xs bg-gray-200 dark:bg-gray-600 p-1 rounded">{optionalHeaders.join(', ')}</code></li>
                                <li>Baris pertama harus berisi header kolom.</li>
                            </ul>
                        </div>
                    </div>
                )}
                
                {/* Step 2: Preview */}
                {step === 2 && (
                    <div className="flex-grow flex flex-col overflow-hidden">
                        <p className="mb-2">Ditemukan <strong>{parsedData.length}</strong> baris data. Harap periksa preview di bawah sebelum mengimpor.</p>
                        <div className="flex-grow overflow-auto border dark:border-gray-600 rounded-lg">
                             <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                    <tr>
                                        {headers.map(h => <th key={h} className="p-2 font-semibold">{h}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {parsedData.slice(0, 10).map((row, i) => ( // Preview first 10 rows
                                        <tr key={i} className="border-b dark:border-gray-700">
                                            {headers.map(h => <td key={`${i}-${h}`} className="p-2 truncate max-w-[150px]">{row[h]}</td>)}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {parsedData.length > 10 && <p className="text-xs text-center text-gray-500 mt-1">Hanya 10 baris pertama yang ditampilkan.</p>}
                    </div>
                )}

                {/* Step 3: Result */}
                {step === 3 && importResult && (
                    <div className="flex-grow flex flex-col items-center justify-center text-center">
                        <h3 className="text-xl font-bold">Proses Impor Selesai</h3>
                        <div className="flex gap-8 my-4">
                            <div className="p-4 rounded-lg bg-green-100 dark:bg-green-900/50">
                                <p className="text-3xl font-bold text-green-600">{importResult.succeeded}</p>
                                <p>Berhasil Diimpor</p>
                            </div>
                             <div className="p-4 rounded-lg bg-red-100 dark:bg-red-900/50">
                                <p className="text-3xl font-bold text-red-600">{importResult.failed}</p>
                                <p>Gagal Diimpor</p>
                            </div>
                        </div>
                        {importResult.errors.length > 0 && (
                            <div className="w-full text-left mt-4">
                                <p className="font-semibold">Detail Kegagalan:</p>
                                <ul className="text-sm list-disc list-inside max-h-40 overflow-y-auto bg-gray-50 dark:bg-gray-700/50 p-2 rounded-md">
                                    {importResult.errors.map((err, i) => <li key={i}>{err}</li>)}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {/* Footer Buttons */}
                <div className="pt-4 mt-4 border-t dark:border-gray-700 flex justify-between items-center">
                    <div>
                        {step > 1 && <button onClick={resetState} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Mulai Ulang</button>}
                    </div>
                    <div>
                        {step < 3 && <button onClick={handleClose} className="px-4 py-2 rounded-md text-gray-700 mr-2">Batal</button>}
                        {step === 2 && (
                            <button onClick={handleConfirmImport} disabled={isProcessing} className="px-6 py-2 rounded-md text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400">
                                {isProcessing ? 'Memproses...' : `Konfirmasi & Impor ${parsedData.length} Anggota`}
                            </button>
                        )}
                        {step === 3 && <button onClick={handleClose} className="px-6 py-2 rounded-md text-white bg-blue-600 hover:bg-blue-700">Selesai</button>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImportMemberModal;
