
import React, { useState, useEffect } from 'react';

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (amount: number) => void;
    type: 'deposit' | 'withdrawal';
    productName: string;
    currentBalance: number;
    maxAmount?: number;
    fixedAmount?: number;
}

const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, onClose, onSubmit, type, productName, currentBalance, maxAmount, fixedAmount }) => {
    const [amount, setAmount] = useState<string>('');
    const [error, setError] = useState<string>('');
    
    useEffect(() => {
        if (fixedAmount) {
            setAmount(String(fixedAmount));
        } else {
            setAmount('');
        }
        setError('');
    }, [isOpen, fixedAmount]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            setError('Jumlah tidak valid.');
            return;
        }
        if (type === 'withdrawal' && numAmount > currentBalance) {
            setError('Saldo tidak mencukupi.');
            return;
        }
        if (type === 'deposit' && maxAmount !== undefined && numAmount > maxAmount) {
             setError(`Jumlah melebihi sisa tagihan. Maks: ${formatCurrency(maxAmount)}`);
             return;
        }
        onSubmit(numAmount);
        setAmount('');
        setError('');
    };
    
    const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-2 capitalize">{type === 'deposit' ? 'Setoran' : 'Penarikan'} {productName}</h2>
                <p className="mb-4 text-gray-500 dark:text-gray-400">Saldo saat ini: {formatCurrency(currentBalance)}</p>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="amount" className="block mb-2 font-medium">Jumlah</label>
                        <input
                            type="number"
                            id="amount"
                            value={amount}
                            onChange={(e) => {
                                setAmount(e.target.value);
                                setError('');
                            }}
                            className={`w-full p-2 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light focus:border-transparent ${fixedAmount ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
                            placeholder="0"
                            autoFocus
                            readOnly={!!fixedAmount}
                            max={maxAmount}
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Batal</button>
                        <button type="submit" className={`px-4 py-2 rounded-md text-white ${type === 'deposit' ? 'bg-green-500 hover:bg-green-600' : 'bg-yellow-500 hover:bg-yellow-600'}`}>
                            Konfirmasi
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TransactionModal;
