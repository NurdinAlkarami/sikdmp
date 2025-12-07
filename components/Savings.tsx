import React, { useState, useEffect, useMemo } from 'react';
import { useData } from '../App';
import { SIMPANAN_POKOK_ID, SIMPANAN_WAJIB_ID } from '../hooks/useMockData';
import { Member, SavingsAccount, Transaction } from '../types';
import TransactionModal from './TransactionModal';
import Receipt from './Receipt';
import NewAccountModal from './NewAccountModal';
import PayMandatorySavingsModal from './PayMandatorySavingsModal';

const Savings: React.FC = () => {
    const { 
        members, savingsAccounts, getSavingsByMemberId, addTransaction, savingsProducts, 
        addSavingsAccount, getPokokTargetAmount, payMultipleMandatoryMonths
    } = useData();
    const [selectedMember, setSelectedMember] = useState<Member | null>(null);
    const [memberSavings, setMemberSavings] = useState<SavingsAccount[]>([]);
    const [isTransactionModalOpen, setTransactionModalOpen] = useState(false);
    const [isNewAccountModalOpen, setNewAccountModalOpen] = useState(false);
    const [isPayMandatoryModalOpen, setPayMandatoryModalOpen] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState<SavingsAccount | null>(null);
    const [transactionType, setTransactionType] = useState<'deposit' | 'withdrawal'>('deposit');
    const [latestTransaction, setLatestTransaction] = useState<Transaction | null>(null);
    const [isReceiptModalOpen, setReceiptModalOpen] = useState(false);
    const [transactionModalConfig, setTransactionModalConfig] = useState<{maxAmount?: number; fixedAmount?: number}>({});
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (selectedMember) {
            setMemberSavings(getSavingsByMemberId(selectedMember.id));
        } else {
            setMemberSavings([]);
        }
    }, [selectedMember, getSavingsByMemberId, savingsAccounts]);

    const filteredMembers = useMemo(() => {
        if (!searchTerm) {
            return members;
        }
        const lowercasedFilter = searchTerm.toLowerCase();
        return members.filter(member =>
            member.name.toLowerCase().includes(lowercasedFilter) ||
            member.memberNumber.toLowerCase().includes(lowercasedFilter)
        );
    }, [members, searchTerm]);

    const handleSelectMember = (member: Member) => {
        setSelectedMember(member);
        setMemberSavings(getSavingsByMemberId(member.id));
    };

    const handleOpenTransactionModal = (account: SavingsAccount, type: 'deposit' | 'withdrawal') => {
        setSelectedAccount(account);
        setTransactionType(type);
        
        let config = {};
        if (account.productId === SIMPANAN_POKOK_ID) {
            const POKOK_TARGET_AMOUNT = getPokokTargetAmount();
            const remaining = (account.targetAmount || POKOK_TARGET_AMOUNT) - account.balance;
            config = { maxAmount: remaining > 0 ? remaining : 0 };
        }
        setTransactionModalConfig(config);
        setTransactionModalOpen(true);
    };

    const handleTransaction = (amount: number) => {
        if (selectedMember && selectedAccount) {
           const newTransaction = addTransaction(selectedMember.id, selectedAccount.productId, transactionType, amount);
           setTransactionModalOpen(false);
           if (newTransaction) {
               setLatestTransaction(newTransaction);
               setReceiptModalOpen(true);
               setMemberSavings(getSavingsByMemberId(selectedMember.id));
           }
        }
    };
    
    const handlePayMandatorySavings = (months: string[]) => {
        if (selectedMember && months.length > 0) {
            const newTransaction = payMultipleMandatoryMonths(selectedMember.id, months);
            setPayMandatoryModalOpen(false);
            if(newTransaction) {
                 const updatedSavings = getSavingsByMemberId(selectedMember.id);
                 const updatedAccount = updatedSavings.find(acc => acc.productId === SIMPANAN_WAJIB_ID)
                 setMemberSavings(updatedSavings);
                 setSelectedAccount(updatedAccount || null);
                 setLatestTransaction(newTransaction);
                 setReceiptModalOpen(true);
            }
        }
    };

    const handleCreateNewAccount = (productId: string, initialDeposit: number) => {
        if (selectedMember) {
            const newTransaction = addSavingsAccount(selectedMember.id, productId, initialDeposit);
            if (newTransaction) {
                const updatedSavings = getSavingsByMemberId(selectedMember.id);
                setMemberSavings(updatedSavings);
                const newAccount = updatedSavings.find(acc => acc.productId === productId);
                setSelectedAccount(newAccount || null);
                setLatestTransaction(newTransaction);
                setReceiptModalOpen(true);
            }
        }
        setNewAccountModalOpen(false);
    };

    const availableProductsToOpen = useMemo(() => {
        if (!selectedMember) return [];
        const existingProductIds = new Set(memberSavings.map(acc => acc.productId));
        return savingsProducts.filter(p => !p.isFixed && !existingProductIds.has(p.id));
    }, [selectedMember, memberSavings, savingsProducts]);
    
    const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
    
    const handleExportHistory = () => {
        if (!selectedMember) return;

        const allTransactions = memberSavings.flatMap(account => {
            const product = savingsProducts.find(p => p.id === account.productId);
            return account.transactions.map(tx => ({
                ...tx,
                productName: product?.name || 'N/A'
            }));
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        const headers = ['ID Transaksi', 'Tanggal', 'Jenis Simpanan', 'Jenis Transaksi', 'Jumlah', 'Saldo Akhir', 'Petugas', 'Catatan'];
        const rows = allTransactions.map(tx => [
            tx.id,
            new Date(tx.date).toLocaleString('id-ID'),
            tx.productName,
            tx.type === 'deposit' ? 'Setoran' : 'Penarikan',
            tx.amount,
            tx.balanceAfter,
            tx.officer,
            (tx.notes || '').replace(/,/g, ';')
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `riwayat_simpanan_${selectedMember.memberNumber}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const renderAccountCard = (account: SavingsAccount) => {
        const product = savingsProducts.find(p => p.id === account.productId);
        if (!product) return null;

        if (product.id === SIMPANAN_POKOK_ID) {
            const target = account.targetAmount || getPokokTargetAmount();
            const progress = target > 0 ? (account.balance / target) * 100 : 100;
            const isPaidOff = account.balance >= target;
            return (
                 <div key={account.productId} className="p-4 border rounded-lg dark:border-gray-700 space-y-3">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="font-bold text-lg">{product.name}</h3>
                            <p className="text-sm text-gray-500">Target: {formatCurrency(target)}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${isPaidOff ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {isPaidOff ? 'Lunas' : 'Belum Lunas'}
                        </span>
                    </div>
                    <div>
                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2.5">
                            <div className="bg-primary-light h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                        </div>
                        <p className="text-right text-sm font-medium mt-1">{formatCurrency(account.balance)} / {formatCurrency(target)}</p>
                    </div>
                    {!isPaidOff && (
                        <button onClick={() => handleOpenTransactionModal(account, 'deposit')} className="w-full bg-blue-500 text-white px-3 py-2 rounded-md text-sm font-semibold hover:bg-blue-600">
                           Bayar Cicilan
                        </button>
                    )}
                </div>
            )
        }
        
        if (product.id === SIMPANAN_WAJIB_ID) {
            const joinDate = new Date(selectedMember?.joinDate || '2024-01-01');
            const currentDate = new Date();
            let monthsToDisplay: { key: string, label: string }[] = [];
            for (let d = joinDate; d <= currentDate; d.setMonth(d.getMonth() + 1)) {
                const monthKey = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
                const monthLabel = d.toLocaleString('id-ID', { month: 'long', year: 'numeric' });
                monthsToDisplay.push({ key: monthKey, label: monthLabel });
            }
            monthsToDisplay.reverse(); // Show latest month first

            return (
                 <div key={account.productId} className="p-4 border rounded-lg dark:border-gray-700">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="font-bold text-lg">{product.name}</h3>
                            <p className="text-2xl font-semibold text-primary-light dark:text-red-400">{formatCurrency(account.balance)}</p>
                        </div>
                         <button 
                            onClick={() => {setSelectedAccount(account); setPayMandatoryModalOpen(true);}}
                            className="bg-blue-500 text-white px-3 py-2 rounded-md text-sm font-semibold hover:bg-blue-600"
                        >
                           Bayar Iuran Wajib
                        </button>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                        {monthsToDisplay.map(({key, label}) => {
                            const isPaid = account.paidMonths?.includes(key);
                            return (
                                <div key={key} className="flex justify-between items-center text-sm p-2 rounded-md bg-gray-50 dark:bg-gray-700/50">
                                    <span>{label}</span>
                                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${isPaid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {isPaid ? 'Lunas' : 'Belum Lunas'}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )
        }

        return (
             <div key={account.productId} className="p-4 border rounded-lg dark:border-gray-700">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">{product?.name}</h3>
                        <p className="text-2xl font-semibold text-primary-light dark:text-red-400">{formatCurrency(account.balance)}</p>
                    </div>
                    <div className="flex space-x-2">
                        <button onClick={() => handleOpenTransactionModal(account, 'deposit')} className="bg-green-500 text-white px-3 py-1 rounded-md text-sm hover:bg-green-600">Setor</button>
                        <button onClick={() => handleOpenTransactionModal(account, 'withdrawal')} className="bg-yellow-500 text-white px-3 py-1 rounded-md text-sm hover:bg-yellow-600">Tarik</button>
                    </div>
                </div>
                {account.transactions.length > 0 && (
                    <details className="mt-2">
                        <summary className="cursor-pointer text-sm text-gray-500">Lihat Riwayat Transaksi</summary>
                        <ul className="mt-2 text-sm space-y-1 max-h-40 overflow-y-auto">
                            {account.transactions.slice().reverse().map(tx => (
                                <li key={tx.id} className={`flex justify-between p-1 rounded ${tx.type === 'deposit' ? 'bg-green-50 dark:bg-green-900/50' : 'bg-red-50 dark:bg-red-900/50'}`}>
                                    <span>{new Date(tx.date).toLocaleDateString('id-ID')}</span>
                                    <span>{tx.type === 'deposit' ? '+' : '-'} {formatCurrency(tx.amount)}</span>
                                    <span>Saldo: {formatCurrency(tx.balanceAfter)}</span>
                                </li>
                            ))}
                        </ul>
                    </details>
                )}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md h-fit flex flex-col">
                <h2 className="text-lg font-bold mb-2">Daftar Anggota</h2>
                <div className="relative mb-2">
                    <input
                        type="text"
                        placeholder="Cari anggota..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-8 border rounded-md bg-transparent dark:border-gray-600"
                    />
                    <div className="absolute inset-y-0 left-0 flex items-center pl-2 text-gray-400">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                </div>
                <ul className="flex-grow overflow-y-auto max-h-96">
                    {filteredMembers.map(member => (
                        <li key={member.id} onClick={() => handleSelectMember(member)} 
                            className={`p-3 rounded-md cursor-pointer ${selectedMember?.id === member.id ? 'bg-primary-light text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <p className="font-semibold">{member.name}</p>
                            <p className="text-sm opacity-80">{member.memberNumber}</p>
                        </li>
                    ))}
                    {filteredMembers.length === 0 && (
                        <li className="p-3 text-center text-gray-500">Anggota tidak ditemukan.</li>
                    )}
                </ul>
            </div>
            <div className="md:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                {selectedMember ? (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold mb-1">Rekening Simpanan</h2>
                                <p className="text-gray-500 dark:text-gray-400">Anggota: {selectedMember.name}</p>
                            </div>
                            <div className="flex gap-2">
                                {availableProductsToOpen.length > 0 && (
                                    <button
                                        onClick={() => setNewAccountModalOpen(true)}
                                        className="bg-primary-light hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm"
                                    >
                                        + Buka Rekening Baru
                                    </button>
                                )}
                                <button onClick={handleExportHistory} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm">
                                    Export Riwayat
                                </button>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {memberSavings.length > 0 ? memberSavings
                                .sort((a,b) => a.productId.localeCompare(b.productId))
                                .map(renderAccountCard) 
                            : (
                                <div className="text-center py-8 text-gray-500">
                                    <p>Anggota ini belum memiliki rekening simpanan.</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        <p>Pilih anggota dari daftar untuk melihat detail simpanan.</p>
                    </div>
                )}
            </div>

            {isTransactionModalOpen && selectedAccount && (
                <TransactionModal 
                    isOpen={isTransactionModalOpen}
                    onClose={() => setTransactionModalOpen(false)}
                    onSubmit={handleTransaction}
                    type={transactionType}
                    productName={savingsProducts.find(p => p.id === selectedAccount.productId)?.name || ''}
                    currentBalance={selectedAccount.balance}
                    {...transactionModalConfig}
                />
            )}

            {isPayMandatoryModalOpen && selectedMember && selectedAccount && (
                <PayMandatorySavingsModal 
                    isOpen={isPayMandatoryModalOpen}
                    onClose={() => setPayMandatoryModalOpen(false)}
                    onSubmit={handlePayMandatorySavings}
                    member={selectedMember}
                    account={selectedAccount}
                />
            )}

            {isReceiptModalOpen && latestTransaction && selectedMember && selectedAccount && (
                <Receipt 
                    transaction={latestTransaction}
                    member={selectedMember}
                    productName={savingsProducts.find(p => p.id === selectedAccount.productId)?.name || ''}
                    onClose={() => setReceiptModalOpen(false)}
                />
            )}

            {isNewAccountModalOpen && selectedMember && (
                <NewAccountModal
                    isOpen={isNewAccountModalOpen}
                    onClose={() => setNewAccountModalOpen(false)}
                    onSubmit={handleCreateNewAccount}
                    availableProducts={availableProductsToOpen}
                />
            )}
        </div>
    );
};

export default Savings;