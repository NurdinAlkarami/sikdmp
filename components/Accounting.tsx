import React, { useState } from 'react';
import { useData } from '../App';
import GeneralTransactionModal from './GeneralTransactionModal';
import { GeneralTransaction } from '../types';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactElement; }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-gray-700/50 p-4 rounded-lg shadow flex items-center space-x-4">
        <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
        </div>
    </div>
);

const Accounting: React.FC = () => {
    const { summary, generalLedger, addGeneralTransaction, chartOfAccounts } = useData();
    const [isModalOpen, setModalOpen] = useState(false);

    const totalAssets = summary.totalSavings + summary.totalLoans;
    const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

    const handleAddTransaction = (data: Omit<GeneralTransaction, 'id' | 'date'>) => {
        addGeneralTransaction(data);
        setModalOpen(false);
        return true;
    };

    const getAccountName = (code: string) => {
        return chartOfAccounts.find(acc => acc.code === code)?.name || 'N/A';
    }

    const handleExportCsv = () => {
        const headers = ['Tanggal', 'Keterangan', 'ID Akun', 'Nama Akun', 'Debit', 'Kredit'];
        const rows = generalLedger.flatMap(tx => {
            return tx.entries.map(entry => [
                new Date(tx.date).toLocaleDateString('id-ID'),
                `"${tx.description.replace(/"/g, '""')}"`,
                entry.accountCode,
                `"${getAccountName(entry.accountCode).replace(/"/g, '""')}"`,
                entry.debit,
                entry.credit,
            ]);
        });

        const csvContent = "data:text/csv;charset=utf-8,"
            + [headers.join(","), ...rows.map(row => row.join(","))].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "jurnal_umum_sikdmp.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Kas & Bank" value={formatCurrency(summary.totalSavings)} icon={<CashIcon />} />
                <StatCard title="Piutang Pinjaman" value={formatCurrency(summary.totalLoans)} icon={<LoanIcon />} />
                <StatCard title="Total Aset" value={formatCurrency(totalAssets)} icon={<AssetIcon />} />
                <StatCard title="Total Simpanan Anggota" value={formatCurrency(summary.totalSavings)} icon={<SavingsIcon />} />
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                <div className="flex flex-wrap gap-4 items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Jurnal Umum</h2>
                    <div className="flex gap-2">
                        <button onClick={() => setModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm">
                            + Buat Jurnal Baru
                        </button>
                        <button onClick={handleExportCsv} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm">
                            Export CSV
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left table-auto">
                        <thead>
                            <tr className="border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                                <th className="p-3">Tanggal</th>
                                <th className="p-3">Keterangan</th>
                                <th className="p-3">Akun</th>
                                <th className="p-3 text-right">Debit</th>
                                <th className="p-3 text-right">Kredit</th>
                            </tr>
                        </thead>
                        <tbody>
                            {generalLedger.slice().reverse().map(tx => (
                                <React.Fragment key={tx.id}>
                                    <tr className="border-b dark:border-gray-700">
                                        <td className="p-3 text-sm text-gray-500 row-span-2">{new Date(tx.date).toLocaleDateString('id-ID')}</td>
                                        <td className="p-3 font-medium italic" colSpan={4}>{tx.description}</td>
                                    </tr>
                                    {tx.entries.map((entry, index) => (
                                         <tr key={`${tx.id}-${index}`} className="border-b dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                            <td></td>
                                            <td></td>
                                            <td className={`p-3 ${entry.credit > 0 ? 'pl-8' : ''}`}>{getAccountName(entry.accountCode)} ({entry.accountCode})</td>
                                            <td className="p-3 text-right font-mono text-gray-700 dark:text-gray-300">
                                                {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                                            </td>
                                            <td className="p-3 text-right font-mono text-gray-700 dark:text-gray-300">
                                                {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </React.Fragment>
                            ))}
                            {generalLedger.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-center py-8 text-gray-500">
                                        Belum ada transaksi operasional.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <GeneralTransactionModal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleAddTransaction}
            />
        </div>
    );
};

const CashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const LoanIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9.5V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4l-2 2h14l-2-2z" /></svg>;
const AssetIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>;
const SavingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>;

export default Accounting;