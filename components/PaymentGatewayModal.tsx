import React, { useState, useEffect } from 'react';
import { QRCodeCanvas as QRCode } from 'qrcode.react';
import { useData } from '../App';

interface PaymentGatewayModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    method: 'transfer' | 'online';
    amount: number;
    memberName: string;
}

const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({ isOpen, onClose, onSuccess, method, amount, memberName }) => {
    const { paymentSettings } = useData();
    const [isProcessing, setIsProcessing] = useState(false);
    const [isPaid, setIsPaid] = useState(false);

    const bankAccount = paymentSettings.bankAccounts[0];
    const qris = paymentSettings.qris;

    useEffect(() => {
        if (!isOpen) {
            setIsProcessing(false);
            setIsPaid(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleConfirmPayment = () => {
        setIsProcessing(true);
        // Simulate API call to check payment status
        setTimeout(() => {
            setIsPaid(true);
            setIsProcessing(false);
            // Wait for 2 seconds on success screen then call onSuccess
            setTimeout(() => {
                onSuccess();
            }, 2000);
        }, 2500);
    };

    const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
    
    const qrValue = qris.imageUrl ? '' : JSON.stringify({ // QR is image, so value doesn't matter, unless image is missing
        merchant: 'siKDMP',
        name: memberName,
        amount: amount,
        transaction_id: `REG-${Date.now()}`
    });

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[70]">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-sm text-center">
                {isPaid ? (
                    <div className="flex flex-col items-center justify-center h-64">
                        <svg className="w-16 h-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h2 className="text-2xl font-bold mt-4">Pembayaran Berhasil!</h2>
                        <p className="text-gray-500 mt-1">Anggota baru sedang didaftarkan...</p>
                    </div>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold mb-2">Selesaikan Pembayaran</h2>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">Total Setoran Awal: <span className="font-bold text-primary-light dark:text-red-400">{formatCurrency(amount)}</span></p>
                        
                        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            {method === 'transfer' ? (
                                <div className="space-y-3">
                                    <p className="font-semibold">Transfer ke Rekening Bank</p>
                                    {bankAccount ? (
                                    <>
                                        <p className="font-bold text-lg">{bankAccount.bankName}</p>
                                        <p className="text-sm text-gray-500">Nomor Rekening</p>
                                        <p className="text-xl font-mono tracking-widest bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded">{bankAccount.accountNumber}</p>
                                        <p className="text-xs text-gray-400">a/n {bankAccount.accountHolder}</p>
                                    </>
                                    ) : (
                                        <p className="text-sm text-yellow-600 dark:text-yellow-400 p-4">Admin belum mengatur rekening bank tujuan.</p>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-3 flex flex-col items-center">
                                    <p className="font-semibold">Scan QRIS</p>
                                    {qris.imageUrl ? (
                                        <div className="p-2 bg-white rounded-md">
                                            <img src={qris.imageUrl} alt="QRIS" className="w-40 h-40 object-contain"/>
                                        </div>
                                    ) : (
                                        <div className="p-2 bg-white rounded-md">
                                            <QRCode value={qrValue} size={160} />
                                        </div>
                                    )}
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/QRIS_logo.svg/1200px-QRIS_logo.svg.png" alt="QRIS Logo" className="h-5 dark:invert"/>
                                    <p className="text-xs text-gray-400">{qris.providerText}</p>
                                </div>
                            )}
                        </div>

                        <div className="mt-6">
                            <button 
                                onClick={handleConfirmPayment}
                                disabled={isProcessing}
                                className="w-full px-4 py-3 rounded-md text-white bg-green-500 hover:bg-green-600 disabled:bg-gray-400 flex items-center justify-center"
                            >
                                {isProcessing ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Memeriksa Pembayaran...</span>
                                    </>
                                ) : (
                                    <span>Saya Sudah Membayar</span>
                                )}
                            </button>
                            <button onClick={onClose} disabled={isProcessing} className="w-full mt-2 text-sm text-gray-500 hover:underline">
                                Batalkan Pendaftaran
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default PaymentGatewayModal;