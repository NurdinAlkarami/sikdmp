import React, { useState, useEffect, useMemo } from 'react';
import { Member, LoanProduct } from '../types';
import { useData } from '../App';

interface LoanApplicationModalProps {
    isOpen: boolean;
    onClose: () => void;
    member: Member;
    onSuccess: () => void;
}

const LoanApplicationModal: React.FC<LoanApplicationModalProps> = ({ isOpen, onClose, member, onSuccess }) => {
    const { loanProducts, addLoanAccount } = useData();
    const [selectedProductId, setSelectedProductId] = useState<string>(loanProducts[0]?.id || '');
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setSelectedProductId(loanProducts[0]?.id || '');
            setAmount('');
            setError('');
        }
    }, [isOpen, loanProducts]);

    const selectedProduct = useMemo(() => {
        return loanProducts.find(p => p.id === selectedProductId);
    }, [selectedProductId, loanProducts]);

    const simulation = useMemo(() => {
        if (!selectedProduct) return null;
        const principal = parseFloat(amount);
        if (isNaN(principal) || principal <= 0) return null;

        const monthlyInterestRate = selectedProduct.interestRate / 12 / 100;
        const monthlyPrincipal = principal / selectedProduct.tenor;
        const monthlyInterest = principal * monthlyInterestRate; // Flat interest
        const totalMonthlyPayment = monthlyPrincipal + monthlyInterest;

        return {
            monthlyPayment: totalMonthlyPayment,
            totalInterest: monthlyInterest * selectedProduct.tenor,
            totalPayment: totalMonthlyPayment * selectedProduct.tenor,
            adminFee: selectedProduct.adminFee,
            cashOut: principal - selectedProduct.adminFee
        };
    }, [selectedProduct, amount]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            setError('Jumlah pinjaman tidak valid.');
            return;
        }
        if (!selectedProduct) {
            setError('Produk pinjaman tidak valid.');
            return;
        }
        if (numAmount > selectedProduct.maxAmount) {
            setError(`Jumlah melebihi batas maksimal produk (${formatCurrency(selectedProduct.maxAmount)}).`);
            return;
        }
        if (addLoanAccount(member.id, selectedProductId, numAmount)) {
            alert('Pengajuan pinjaman berhasil!');
            onSuccess();
            onClose();
        }
    };
    
    const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-2">Formulir Pengajuan Pinjaman</h2>
                <p className="mb-4 text-gray-500 dark:text-gray-400">Anggota: {member.name}</p>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Form Section */}
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="product" className="block mb-2 font-medium">Pilih Produk Pinjaman</label>
                            <select id="product" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}
                                className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600">
                                {loanProducts.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                         <div>
                            <label htmlFor="amount" className="block mb-2 font-medium">Jumlah Pinjaman</label>
                            <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value)}
                                className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                                placeholder="e.g. 5000000"
                                required
                                max={selectedProduct?.maxAmount}
                            />
                        </div>
                        {error && <p className="text-red-500 text-sm">{error}</p>}
                    </div>
                    
                    {/* Simulation Section */}
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-2">
                         <h3 className="font-semibold text-center mb-3">Simulasi Angsuran</h3>
                         {simulation ? (
                            <div className="text-sm space-y-2">
                                <InfoRow label="Angsuran / Bulan" value={formatCurrency(simulation.monthlyPayment)} />
                                <InfoRow label="Jangka Waktu" value={`${selectedProduct?.tenor} bulan`} />
                                <InfoRow label="Suku Bunga" value={`${selectedProduct?.interestRate}% / tahun (flat)`} />
                                <InfoRow label="Total Bunga" value={formatCurrency(simulation.totalInterest)} />
                                <InfoRow label="Total Pengembalian" value={formatCurrency(simulation.totalPayment)} />
                                <hr className="dark:border-gray-600 my-2" />
                                <InfoRow label="Biaya Administrasi" value={formatCurrency(simulation.adminFee)} />
                                <InfoRow label="Dana Diterima" value={formatCurrency(simulation.cashOut)} isBold={true} />
                            </div>
                         ) : (
                            <p className="text-center text-gray-500 text-sm">Masukkan jumlah pinjaman untuk melihat simulasi.</p>
                         )}
                    </div>

                    <div className="md:col-span-2 flex justify-end space-x-3 pt-4 border-t dark:border-gray-700">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Batal</button>
                        <button type="submit" disabled={!simulation} className="px-4 py-2 rounded-md text-white bg-primary-light hover:bg-red-700 disabled:bg-gray-400">
                            Ajukan Pinjaman
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const InfoRow: React.FC<{label: string; value: string; isBold?: boolean}> = ({label, value, isBold}) => (
    <div className={`flex justify-between ${isBold ? 'font-bold' : ''}`}>
        <span className="text-gray-500 dark:text-gray-400">{label}</span>
        <span>{value}</span>
    </div>
);

export default LoanApplicationModal;