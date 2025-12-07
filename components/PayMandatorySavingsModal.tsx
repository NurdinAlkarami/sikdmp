import React, { useState, useMemo } from 'react';
import { Member, SavingsAccount } from '../types';
import { useData } from '../App';

interface PayMandatorySavingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (months: string[]) => void;
    member: Member;
    account: SavingsAccount;
}

const PayMandatorySavingsModal: React.FC<PayMandatorySavingsModalProps> = ({ isOpen, onClose, onSubmit, member, account }) => {
    const { getWajibMonthlyAmount } = useData();
    const [selectedMonths, setSelectedMonths] = useState<Set<string>>(new Set());
    
    const WAJIB_MONTHLY_AMOUNT = getWajibMonthlyAmount();

    const unpaidMonths = useMemo(() => {
        const joinDate = new Date(member.joinDate);
        const currentDate = new Date();
        const months: { key: string; label: string }[] = [];
        
        for (let d = new Date(joinDate); d <= currentDate; d.setMonth(d.getMonth() + 1)) {
            const monthKey = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
            if (!account.paidMonths?.includes(monthKey)) {
                const monthLabel = d.toLocaleString('id-ID', { month: 'long', year: 'numeric' });
                months.push({ key: monthKey, label: monthLabel });
            }
        }
        return months;
    }, [member.joinDate, account.paidMonths]);
    
    if (!isOpen) return null;

    const handleToggleMonth = (monthKey: string) => {
        setSelectedMonths(prev => {
            const newSet = new Set(prev);
            if (newSet.has(monthKey)) {
                newSet.delete(monthKey);
            } else {
                newSet.add(monthKey);
            }
            return newSet;
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedMonths.size > 0) {
            onSubmit(Array.from(selectedMonths));
        } else {
            alert("Pilih minimal satu bulan untuk dibayar.");
        }
    };

    const totalAmount = selectedMonths.size * WAJIB_MONTHLY_AMOUNT;
    const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-2">Bayar Iuran Wajib</h2>
                <p className="mb-4 text-gray-500 dark:text-gray-400">Anggota: {member.name}</p>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <h3 className="font-semibold mb-2">Pilih Bulan yang Akan Dibayar:</h3>
                        <div className="max-h-60 overflow-y-auto border dark:border-gray-600 rounded-md p-2 space-y-2">
                            {unpaidMonths.length > 0 ? (
                                unpaidMonths.map(({ key, label }) => (
                                    <label key={key} className="flex items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedMonths.has(key)}
                                            onChange={() => handleToggleMonth(key)}
                                            className="h-5 w-5 rounded border-gray-300 text-primary-light focus:ring-primary-light"
                                        />
                                        <span className="ml-3 font-medium">{label}</span>
                                    </label>
                                ))
                            ) : (
                                <p className="text-center text-gray-500 p-4">Semua iuran sudah lunas.</p>
                            )}
                        </div>
                    </div>

                    <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg mb-6">
                        <div className="flex justify-between items-center font-bold text-lg">
                            <span>Total Pembayaran:</span>
                            <span className="text-primary-light dark:text-red-400">{formatCurrency(totalAmount)}</span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-right">{selectedMonths.size} bulan x {formatCurrency(WAJIB_MONTHLY_AMOUNT)}</p>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Batal</button>
                        <button type="submit" className="px-4 py-2 rounded-md text-white bg-green-500 hover:bg-green-600" disabled={selectedMonths.size === 0}>
                            Bayar Sekarang
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PayMandatorySavingsModal;