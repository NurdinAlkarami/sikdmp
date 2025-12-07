import React, { useState, useRef } from 'react';
import { useData } from '../App';
import { BankAccount, QrisSettings } from '../types';
import ConfirmModal from './ConfirmModal';
import BankAccountModal from './BankAccountModal';

const PaymentSettings: React.FC = () => {
    const { paymentSettings, addBankAccount, updateBankAccount, deleteBankAccount, updateQris } = useData();
    const [isBankAccountModalOpen, setBankAccountModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState<BankAccount | null>(null);
    
    const [qrisData, setQrisData] = useState<QrisSettings>(paymentSettings.qris);
    const qrisFileInputRef = useRef<HTMLInputElement>(null);

    const handleOpenAddModal = () => {
        setSelectedAccount(null);
        setBankAccountModalOpen(true);
    };

    const handleOpenEditModal = (account: BankAccount) => {
        setSelectedAccount(account);
        setBankAccountModalOpen(true);
    };
    
    const handleOpenDeleteModal = (account: BankAccount) => {
        setSelectedAccount(account);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedAccount) {
            deleteBankAccount(selectedAccount.id);
        }
        setDeleteModalOpen(false);
        setSelectedAccount(null);
    };

    const handleQrisImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const newImage = e.target?.result as string;
                setQrisData(prev => ({ ...prev, imageUrl: newImage }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveQris = () => {
        updateQris(qrisData);
        alert('Pengaturan QRIS berhasil disimpan!');
    };

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Pengaturan Pembayaran</h2>
            
            {/* Bank Account Management */}
            <div className="mb-8 p-4 border rounded-lg dark:border-gray-700">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Akun Bank (Untuk Transfer)</h3>
                    <button onClick={handleOpenAddModal} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm">
                        + Tambah Akun
                    </button>
                </div>
                <div className="space-y-2">
                    {paymentSettings.bankAccounts.map(account => (
                        <div key={account.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                            <div>
                                <p className="font-semibold">{account.bankName}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{account.accountNumber} (a/n {account.accountHolder})</p>
                            </div>
                            <div className="space-x-2">
                                <button onClick={() => handleOpenEditModal(account)} className="text-blue-500 hover:text-blue-700"><EditIcon/></button>
                                <button onClick={() => handleOpenDeleteModal(account)} className="text-red-500 hover:text-red-700"><TrashIcon/></button>
                            </div>
                        </div>
                    ))}
                    {paymentSettings.bankAccounts.length === 0 && <p className="text-sm text-center text-gray-500 py-3">Belum ada akun bank yang ditambahkan.</p>}
                </div>
            </div>

            {/* QRIS Management */}
            <div className="p-4 border rounded-lg dark:border-gray-700">
                 <h3 className="text-lg font-semibold mb-4">Pembayaran Online (QRIS)</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gambar QRIS</label>
                         <div className="flex items-center gap-4">
                            <div className="w-32 h-32 bg-gray-100 dark:bg-gray-700 rounded-md flex items-center justify-center p-2 border border-gray-200 dark:border-gray-600">
                                {qrisData.imageUrl ? (
                                    <img src={qrisData.imageUrl} alt="QRIS Preview" className="max-w-full max-h-full object-contain" />
                                ) : (
                                    <span className="text-xs text-gray-400 text-center">Belum ada gambar</span>
                                )}
                            </div>
                            <div>
                                <input
                                    type="file"
                                    accept="image/png, image/jpeg"
                                    ref={qrisFileInputRef}
                                    onChange={handleQrisImageChange}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => qrisFileInputRef.current?.click()}
                                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                                >
                                    Ubah Gambar
                                </button>
                                <p className="text-xs text-gray-500 mt-1">Upload gambar QRIS statis Anda.</p>
                            </div>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="providerText" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Teks Pendukung</label>
                        <input
                            id="providerText"
                            type="text"
                            value={qrisData.providerText}
                            onChange={(e) => setQrisData(prev => ({ ...prev, providerText: e.target.value }))}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                        />
                         <p className="text-xs text-gray-500 mt-1">Contoh: Didukung oleh GoPay, OVO, dll.</p>
                    </div>
                 </div>
                 <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                    <button
                        onClick={handleSaveQris}
                        className="bg-primary-light hover:bg-red-700 text-white font-bold py-2 px-6 rounded-md transition-colors"
                    >
                        Simpan Pengaturan QRIS
                    </button>
                </div>
            </div>


            <BankAccountModal
                isOpen={isBankAccountModalOpen}
                onClose={() => setBankAccountModalOpen(false)}
                onSubmit={(data) => {
                    if (selectedAccount) {
                        updateBankAccount({ ...data, id: selectedAccount.id });
                    } else {
                        addBankAccount(data);
                    }
                }}
                initialData={selectedAccount}
            />

            {selectedAccount && (
                <ConfirmModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setDeleteModalOpen(false)}
                    onConfirm={handleConfirmDelete}
                    title="Konfirmasi Hapus Akun"
                    message={`Apakah Anda yakin ingin menghapus akun bank ${selectedAccount.bankName} (${selectedAccount.accountNumber})?`}
                />
            )}
        </div>
    );
};

const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

export default PaymentSettings;