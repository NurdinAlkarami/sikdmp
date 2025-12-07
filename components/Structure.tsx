import React, { useState } from 'react';
import { useData } from '../App';
import { Dusun } from '../types';
import ConfirmModal from './ConfirmModal';
import EditDusunModal from './EditDusunModal';

const Structure: React.FC = () => {
    const { dusunList, addDusun, addRt, updateDusun, deleteDusun } = useData();
    const [newDusunName, setNewDusunName] = useState('');
    const [newRt, setNewRt] = useState<{ dusunId: string | null; name: string }>({ dusunId: null, name: '' });
    
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [selectedDusun, setSelectedDusun] = useState<Dusun | null>(null);

    const handleAddDusun = (e: React.FormEvent) => {
        e.preventDefault();
        if (newDusunName.trim()) {
            if(addDusun(newDusunName.trim())) {
                setNewDusunName('');
            }
        }
    };

    const handleAddRt = (e: React.FormEvent) => {
        e.preventDefault();
        if (newRt.dusunId && newRt.name.trim()) {
            addRt(newRt.dusunId, newRt.name.trim());
            setNewRt({ dusunId: null, name: '' });
        }
    };

    const openDeleteModal = (dusun: Dusun) => {
        setSelectedDusun(dusun);
        setDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (selectedDusun) {
            deleteDusun(selectedDusun.id);
        }
        setDeleteModalOpen(false);
        setSelectedDusun(null);
    };

    const openEditModal = (dusun: Dusun) => {
        setSelectedDusun(dusun);
        setEditModalOpen(true);
    };

    const handleUpdateDusun = (newName: string) => {
        if (selectedDusun) {
            updateDusun(selectedDusun.id, newName);
        }
        setEditModalOpen(false);
        setSelectedDusun(null);
    };

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Kolom Dusun */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-bold mb-4">Kelola Dusun</h2>
                    <form onSubmit={handleAddDusun} className="flex gap-2 mb-4">
                        <input
                            type="text"
                            value={newDusunName}
                            onChange={(e) => setNewDusunName(e.target.value)}
                            placeholder="Nama Dusun Baru"
                            className="flex-grow p-2 border rounded-md bg-transparent dark:border-gray-600"
                        />
                        <button type="submit" className="bg-primary-light text-white px-4 py-2 rounded-md hover:bg-red-700">
                            Tambah
                        </button>
                    </form>
                    <ul className="space-y-2">
                        {dusunList.map(dusun => (
                            <li key={dusun.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                                <span className="font-semibold">{dusun.name}</span>
                                <div className="space-x-2">
                                    <button onClick={() => openEditModal(dusun)} className="text-blue-500 hover:text-blue-700"><EditIcon/></button>
                                    <button onClick={() => openDeleteModal(dusun)} className="text-red-500 hover:text-red-700"><TrashIcon/></button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Kolom RT */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-bold mb-4">Kelola RT</h2>
                    <form onSubmit={handleAddRt} className="space-y-3 mb-4">
                        <select
                            value={newRt.dusunId || ''}
                            onChange={(e) => setNewRt({ ...newRt, dusunId: e.target.value })}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                        >
                            <option value="" disabled>Pilih Dusun</option>
                            {dusunList.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newRt.name}
                                onChange={(e) => setNewRt({ ...newRt, name: e.target.value })}
                                placeholder="Nama/Nomor RT Baru"
                                className="flex-grow p-2 border rounded-md bg-transparent dark:border-gray-600"
                                disabled={!newRt.dusunId}
                            />
                            <button type="submit" className="bg-primary-light text-white px-4 py-2 rounded-md hover:bg-red-700" disabled={!newRt.dusunId}>
                                Tambah
                            </button>
                        </div>
                    </form>
                    <div className="space-y-4">
                        {dusunList.map(dusun => (
                            <div key={dusun.id}>
                                <h3 className="font-semibold border-b dark:border-gray-600 pb-1 mb-2">{dusun.name}</h3>
                                {dusun.rts.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {dusun.rts.map(rt => (
                                            <span key={rt} className="px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300 rounded-full text-sm">
                                                RT {rt}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500 italic">Belum ada RT</p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            
            <ConfirmModal 
                isOpen={isDeleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Konfirmasi Hapus"
                message={`Apakah Anda yakin ingin menghapus dusun "${selectedDusun?.name}"? Tindakan ini tidak dapat diurungkan.`}
            />

            {selectedDusun && (
                <EditDusunModal 
                    isOpen={isEditModalOpen}
                    onClose={() => setEditModalOpen(false)}
                    onSubmit={handleUpdateDusun}
                    dusun={selectedDusun}
                />
            )}
        </>
    );
};

const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

export default Structure;