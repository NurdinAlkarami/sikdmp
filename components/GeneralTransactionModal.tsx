import React, { useState, useEffect } from 'react';
import { GeneralTransaction, GeneralJournalEntry } from '../types';
import { useData } from '../App';

interface GeneralTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Omit<GeneralTransaction, 'id' | 'date'>) => boolean;
}

const GeneralTransactionModal: React.FC<GeneralTransactionModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const { chartOfAccounts, businessUnits } = useData();
    const [description, setDescription] = useState('');
    const [entries, setEntries] = useState<GeneralJournalEntry[]>([
        { accountCode: '', debit: 0, credit: 0 },
        { accountCode: '', debit: 0, credit: 0 },
    ]);
    const [businessUnitId, setBusinessUnitId] = useState<string | undefined>(undefined);
    const [showUnitSelector, setShowUnitSelector] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setDescription('');
            setEntries([ { accountCode: '', debit: 0, credit: 0 }, { accountCode: '', debit: 0, credit: 0 } ]);
            setBusinessUnitId(undefined);
            setShowUnitSelector(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleEntryChange = (index: number, field: keyof GeneralJournalEntry, value: string) => {
        const newEntries = [...entries];
        const entry = { ...newEntries[index] };

        if (field === 'accountCode') {
            entry.accountCode = value;
            if (value.startsWith('4')) { // Revenue account
                setShowUnitSelector(true);
            } else if (entries.every(e => !e.accountCode.startsWith('4'))) {
                setShowUnitSelector(false);
                setBusinessUnitId(undefined);
            }
        } else { // debit or credit
            const numValue = parseFloat(value) || 0;
            if (field === 'debit' && numValue > 0) {
                entry.debit = numValue;
                entry.credit = 0;
            } else if (field === 'credit' && numValue > 0) {
                entry.credit = numValue;
                entry.debit = 0;
            } else {
                 entry[field] = 0;
            }
        }
        newEntries[index] = entry;
        setEntries(newEntries);
    };
    
    const addEntryRow = () => {
        setEntries([...entries, { accountCode: '', debit: 0, credit: 0 }]);
    };

    const removeEntryRow = (index: number) => {
        if (entries.length > 2) {
            const newEntries = entries.filter((_, i) => i !== index);
            setEntries(newEntries);
        }
    };
    
    const totalDebit = entries.reduce((sum, e) => sum + e.debit, 0);
    const totalCredit = entries.reduce((sum, e) => sum + e.credit, 0);
    const isBalanced = totalDebit === totalCredit && totalDebit > 0;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isBalanced) {
            alert('Jurnal tidak seimbang. Total Debit harus sama dengan Total Kredit.');
            return;
        }
        if (description.trim() && entries.every(e => e.accountCode)) {
            if (onSubmit({ description, entries, businessUnitId })) {
                onClose();
            }
        } else {
            alert('Harap isi keterangan dan pilih akun untuk semua baris jurnal.');
        }
    };
    
    const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', {}).format(amount);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-2xl">
                <h2 className="text-2xl font-bold mb-4">Buat Jurnal Umum Baru</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="description" className="block mb-2 font-medium">Keterangan</label>
                        <input id="description" type="text" value={description} onChange={(e) => setDescription(e.target.value)}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600" required />
                    </div>
                    
                    {showUnitSelector && (
                         <div>
                            <label htmlFor="businessUnit" className="block mb-2 font-medium">Asal Unit Usaha (Pendapatan)</label>
                            <select id="businessUnit" value={businessUnitId || ''} onChange={(e) => setBusinessUnitId(e.target.value || undefined)}
                                className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600">
                                <option value="">Tidak terkait Unit Usaha</option>
                                {businessUnits.map(unit => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
                            </select>
                        </div>
                    )}

                    {/* Journal Entries */}
                    <div className="space-y-2">
                        {entries.map((entry, index) => (
                             <div key={index} className="grid grid-cols-12 gap-2 items-center">
                                <div className="col-span-5">
                                    <select value={entry.accountCode} onChange={e => handleEntryChange(index, 'accountCode', e.target.value)}
                                        className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600 text-sm">
                                        <option value="">Pilih Akun...</option>
                                        {chartOfAccounts.map(acc => <option key={acc.code} value={acc.code}>{acc.code} - {acc.name}</option>)}
                                    </select>
                                </div>
                                <div className="col-span-3">
                                    <input type="number" placeholder="Debit" value={entry.debit || ''} onChange={e => handleEntryChange(index, 'debit', e.target.value)}
                                        className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600 text-right" />
                                </div>
                                <div className="col-span-3">
                                    <input type="number" placeholder="Kredit" value={entry.credit || ''} onChange={e => handleEntryChange(index, 'credit', e.target.value)}
                                        className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600 text-right" />
                                </div>
                                <div className="col-span-1">
                                    {entries.length > 2 && <button type="button" onClick={() => removeEntryRow(index)} className="text-red-500 hover:text-red-700">X</button>}
                                </div>
                            </div>
                        ))}
                    </div>
                    <button type="button" onClick={addEntryRow} className="text-sm text-blue-600 hover:text-blue-800">+ Tambah Baris</button>
                    
                    {/* Totals */}
                    <div className="grid grid-cols-12 gap-2 items-center font-bold border-t pt-2 dark:border-gray-600">
                        <div className="col-span-5 text-right">Total</div>
                        <div className="col-span-3 text-right font-mono">{formatCurrency(totalDebit)}</div>
                        <div className="col-span-3 text-right font-mono">{formatCurrency(totalCredit)}</div>
                        <div className="col-span-1"></div>
                    </div>
                    {!isBalanced && totalDebit + totalCredit > 0 && <p className="text-red-500 text-sm text-center">Total Debit dan Kredit belum seimbang.</p>}
                    
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Batal</button>
                        <button type="submit" disabled={!isBalanced} className="px-4 py-2 rounded-md text-white bg-primary-light hover:bg-red-700 disabled:bg-gray-400">Simpan Jurnal</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default GeneralTransactionModal;