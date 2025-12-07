import React, { useState } from 'react';
import { SavingsProduct } from '../types';

interface NewAccountModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (productId: string, initialDeposit: number) => void;
    availableProducts: SavingsProduct[];
}

const NewAccountModal: React.FC<NewAccountModalProps> = ({ isOpen, onClose, onSubmit, availableProducts }) => {
    const [selectedProductId, setSelectedProductId] = useState<string>(availableProducts[0]?.id || '');
    const [initialDeposit, setInitialDeposit] = useState<string>('');
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const numAmount = parseFloat(initialDeposit);
        if (isNaN(numAmount) || numAmount < 0) {
            setError('Jumlah setoran awal tidak valid.');
            return;
        }
        if (!selectedProductId) {
            setError('Silakan pilih jenis simpanan.');
            return;
        }
        onSubmit(selectedProductId, numAmount);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-4">Buka Rekening Simpanan Baru</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="product" className="block mb-2 font-medium">Jenis Simpanan</label>
                        <select
                            id="product"
                            value={selectedProductId}
                            onChange={(e) => setSelectedProductId(e.target.value)}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                        >
                            {availableProducts.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="amount" className="block mb-2 font-medium">Setoran Awal</label>
                        <input
                            type="number"
                            id="amount"
                            value={initialDeposit}
                            onChange={(e) => {
                                setInitialDeposit(e.target.value);
                                setError('');
                            }}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light focus:border-transparent"
                            placeholder="0"
                            autoFocus
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Batal</button>
                        <button type="submit" className="px-4 py-2 rounded-md text-white bg-primary-light hover:bg-red-700">
                            Buka Rekening
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewAccountModal;
