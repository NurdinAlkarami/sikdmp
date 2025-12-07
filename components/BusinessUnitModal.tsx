import React, { useState, useEffect } from 'react';
import { BusinessUnit } from '../types';

interface BusinessUnitModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Omit<BusinessUnit, 'id'> | BusinessUnit) => void;
    initialData: BusinessUnit | null;
}

const BusinessUnitModal: React.FC<BusinessUnitModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        managerName: ''
    });

    const isEditMode = !!initialData;

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    name: initialData.name,
                    description: initialData.description,
                    managerName: initialData.managerName
                });
            } else {
                setFormData({ name: '', description: '', managerName: '' });
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const dataToSubmit = isEditMode ? { ...initialData, ...formData } : formData;
        onSubmit(dataToSubmit as BusinessUnit);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">{isEditMode ? 'Edit Unit Usaha' : 'Tambah Unit Usaha Baru'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block mb-2 font-medium">Nama Unit Usaha</label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="managerName" className="block mb-2 font-medium">Nama Penanggung Jawab / Manajer</label>
                        <input
                            id="managerName"
                            name="managerName"
                            type="text"
                            value={formData.managerName}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="description" className="block mb-2 font-medium">Deskripsi Singkat</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={3}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                            required
                        />
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">
                            Batal
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-md text-white bg-primary-light hover:bg-red-700">
                           {isEditMode ? 'Simpan Perubahan' : 'Tambah Unit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BusinessUnitModal;
