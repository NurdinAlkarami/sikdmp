import React from 'react';
import { PaymentInstallment } from '../types';

interface LoanPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    installment: PaymentInstallment;
}

const LoanPaymentModal: React.FC<LoanPaymentModalProps> = ({ isOpen, onClose, onConfirm, installment }) => {
    if (!isOpen) return null;
    
    const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-sm">
                <h2 className="text-xl font-bold mb-4">Konfirmasi Pembayaran Angsuran</h2>
                <p className="mb-4 text-sm">Anda akan membayar angsuran ke-{installment.installmentNumber}. Mohon konfirmasi rincian di bawah ini:</p>
                
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-2 text-sm mb-6">
                    <div className="flex justify-between">
                        <span className="text-gray-500">Angsuran Pokok</span>
                        <span>{formatCurrency(installment.principal)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Bunga Pinjaman</span>
                        <span>{formatCurrency(installment.interest)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base pt-2 border-t dark:border-gray-600">
                        <span>Total Pembayaran</span>
                        <span className="text-primary-light dark:text-red-400">{formatCurrency(installment.total)}</span>
                    </div>
                </div>

                <div className="flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">
                        Batal
                    </button>
                    <button onClick={onConfirm} className="px-4 py-2 rounded-md text-white bg-green-600 hover:bg-green-700">
                        Konfirmasi Bayar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoanPaymentModal;