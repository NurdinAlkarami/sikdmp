import React, { useState, useEffect } from 'react';
import { BankAccount } from '../types';

interface BankAccountModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Omit<BankAccount, 'id'>) => void;
    initialData: BankAccount | null;
}

const BankAccountModal: React.FC<BankAccountModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
    const [formData, setFormData] = useState({
        bankName: '',
        accountHolder: '',
        accountNumber: ''
    });

    const isEditMode = !!initialData;

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    bankName: initialData.bankName,
                    accountHolder: initialData.accountHolder,
                    accountNumber: initialData.accountNumber
                });
            } else {
                setFormData({ bankName: '', accountHolder: '', accountNumber: '' });
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">{isEditMode ? 'Edit Akun Bank' : 'Tambah Akun Bank Baru'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="bankName" className="block mb-2 font-medium">Nama Bank</label>
                        <input
                            id="bankName"
                            name="bankName"
                            type="text"
                            value={formData.bankName}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="accountHolder" className="block mb-2 font-medium">Nama Pemilik Rekening</label>
                        <input
                            id="accountHolder"
                            name="accountHolder"
                            type="text"
                            value={formData.accountHolder}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="accountNumber" className="block mb-2 font-medium">Nomor Rekening</label>
                        <input
                            id="accountNumber"
                            name="accountNumber"
                            type="text"
                            value={formData.accountNumber}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                            required
                        />
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">
                            Batal
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-md text-white bg-primary-light hover:bg-red-700">
                           {isEditMode ? 'Simpan Perubahan' : 'Tambah Akun'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BankAccountModal;
