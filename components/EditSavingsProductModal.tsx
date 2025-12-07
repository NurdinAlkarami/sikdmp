import React, { useState, useEffect } from 'react';
import { SavingsProduct } from '../types';

interface EditSavingsProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (newName: string) => void;
    product: SavingsProduct;
}

const EditSavingsProductModal: React.FC<EditSavingsProductModalProps> = ({ isOpen, onClose, onSubmit, product }) => {
    const [name, setName] = useState('');

    useEffect(() => {
        if (product) {
            setName(product.name);
        }
    }, [product]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onSubmit(name.trim());
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Edit Jenis Simpanan</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="productName" className="block mb-2 font-medium">Nama Jenis Simpanan</label>
                        <input
                            id="productName"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">
                            Batal
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-md text-white bg-primary-light hover:bg-red-700">
                            Simpan Perubahan
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditSavingsProductModal;
