import React, { useState, useMemo } from 'react';
import { useData } from '../App';
import { Member, LoanAccount, PaymentInstallment, Transaction } from '../types';
import LoanApplicationModal from './LoanApplicationModal';
import LoanPaymentModal from './LoanPaymentModal';
import LoanReceipt from './LoanReceipt';

const Loans: React.FC = () => {
    const { members, getLoanAccountsByMemberId, loanProducts, addLoanPayment } = useData();
    const [selectedMember, setSelectedMember] = useState<Member | null>(null);
    const [memberLoans, setMemberLoans] = useState<LoanAccount[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const [isApplicationModalOpen, setApplicationModalOpen] = useState(false);
    const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
    const [isReceiptModalOpen, setReceiptModalOpen] = useState(false);

    const [selectedLoan, setSelectedLoan] = useState<LoanAccount | null>(null);
    const [selectedInstallment, setSelectedInstallment] = useState<PaymentInstallment | null>(null);
    const [latestTransaction, setLatestTransaction] = useState<Transaction | null>(null);

    const filteredMembers = useMemo(() => {
        if (!searchTerm) return members;
        const lowercasedFilter = searchTerm.toLowerCase();
        return members.filter(member =>
            member.name.toLowerCase().includes(lowercasedFilter) ||
            member.memberNumber.toLowerCase().includes(lowercasedFilter)
        );
    }, [members, searchTerm]);

    const handleSelectMember = (member: Member) => {
        setSelectedMember(member);
        setMemberLoans(getLoanAccountsByMemberId(member.id));
    };

    const handleOpenPaymentModal = (loan: LoanAccount, installment: PaymentInstallment) => {
        setSelectedLoan(loan);
        setSelectedInstallment(installment);
        setPaymentModalOpen(true);
    };
    
    const handleConfirmPayment = () => {
        if (selectedLoan && selectedInstallment) {
            const transaction = addLoanPayment(selectedLoan.id, selectedInstallment.installmentNumber);
            setPaymentModalOpen(false);
            if (transaction) {
                setLatestTransaction(transaction);
                setReceiptModalOpen(true);
                // Refresh data
                if (selectedMember) {
                    setMemberLoans(getLoanAccountsByMemberId(selectedMember.id));
                }
            }
        }
    };

    const handleExportHistory = () => {
        if (!selectedMember) return;

        const allPayments = memberLoans.flatMap(loan => {
            const product = loanProducts.find(p => p.id === loan.productId);
            return loan.installments
                .filter(inst => inst.status === 'Lunas')
                .map(inst => ({
                    loanId: loan.id,
                    productName: product?.name || 'N/A',
                    ...inst
                }));
        }).sort((a, b) => new Date(b.paymentDate!).getTime() - new Date(a.paymentDate!).getTime());

        const headers = ['ID Pinjaman', 'Nama Pinjaman', 'Angsuran Ke', 'Tanggal Bayar', 'Pokok', 'Bunga', 'Total Bayar'];
        const rows = allPayments.map(p => [
            p.loanId,
            p.productName,
            p.installmentNumber,
            p.paymentDate ? new Date(p.paymentDate).toLocaleString('id-ID') : '',
            p.principal,
            p.interest,
            p.total
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `riwayat_pinjaman_${selectedMember.memberNumber}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });

    const renderLoanDetails = (loan: LoanAccount) => {
        const product = loanProducts.find(p => p.id === loan.productId);
        if (!product) return null;

        return (
            <div key={loan.id} className="p-4 border rounded-lg dark:border-gray-700">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="font-bold text-lg">{product.name}</h3>
                        <p className="text-sm text-gray-500">Pokok Pinjaman: {formatCurrency(loan.principal)}</p>
                        <p className="text-lg font-semibold text-primary-light dark:text-red-400">Sisa Pokok: {formatCurrency(loan.remainingPrincipal)}</p>
                    </div>
                    <span className="text-xs text-gray-400">Tgl Pinjam: {formatDate(loan.startDate)}</span>
                </div>
                
                <h4 className="font-semibold mb-2 text-sm">Jadwal Angsuran</h4>
                <div className="max-h-64 overflow-y-auto pr-2">
                    <table className="w-full text-left text-sm">
                        <thead className="sticky top-0 bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="p-2">Ke-</th>
                                <th className="p-2">Jatuh Tempo</th>
                                <th className="p-2 text-right">Total</th>
                                <th className="p-2 text-center">Status</th>
                                <th className="p-2 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loan.installments.map(inst => (
                                <tr key={inst.installmentNumber} className="border-b dark:border-gray-600">
                                    <td className="p-2">{inst.installmentNumber}</td>
                                    <td className="p-2">{formatDate(inst.dueDate)}</td>
                                    <td className="p-2 text-right font-mono">{formatCurrency(inst.total)}</td>
                                    <td className="p-2 text-center">
                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${inst.status === 'Lunas' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {inst.status}
                                        </span>
                                    </td>
                                    <td className="p-2 text-center">
                                        {inst.status === 'Belum Lunas' ? (
                                            <button onClick={() => handleOpenPaymentModal(loan, inst)} className="text-xs bg-blue-500 hover:bg-blue-600 text-white font-semibold py-1 px-2 rounded">
                                                Bayar
                                            </button>
                                        ) : (
                                            <span className="text-xs text-gray-400">{formatDate(inst.paymentDate!)}</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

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
                                <h2 className="text-xl font-bold mb-1">Rekening Pinjaman</h2>
                                <p className="text-gray-500 dark:text-gray-400">Anggota: {selectedMember.name}</p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setApplicationModalOpen(true)}
                                    className="bg-primary-light hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm"
                                >
                                    + Ajukan Pinjaman Baru
                                </button>
                                <button onClick={handleExportHistory} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm">
                                    Export Riwayat
                                </button>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {memberLoans.length > 0 ? memberLoans.map(renderLoanDetails) 
                            : (
                                <div className="text-center py-8 text-gray-500">
                                    <p>Anggota ini tidak memiliki pinjaman aktif.</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        <p>Pilih anggota dari daftar untuk melihat detail pinjaman.</p>
                    </div>
                )}
            </div>
            
            {selectedMember && (
                <LoanApplicationModal
                    isOpen={isApplicationModalOpen}
                    onClose={() => setApplicationModalOpen(false)}
                    member={selectedMember}
                    onSuccess={() => {
                        // Refresh data after successful application
                        setMemberLoans(getLoanAccountsByMemberId(selectedMember.id));
                    }}
                />
            )}

            {isPaymentModalOpen && selectedLoan && selectedInstallment && selectedMember && (
                <LoanPaymentModal 
                    isOpen={isPaymentModalOpen}
                    onClose={() => setPaymentModalOpen(false)}
                    onConfirm={handleConfirmPayment}
                    installment={selectedInstallment}
                />
            )}

            {isReceiptModalOpen && latestTransaction && selectedLoan && selectedMember && (
                 <LoanReceipt
                    transaction={latestTransaction}
                    member={selectedMember}
                    loan={selectedLoan}
                    onClose={() => setReceiptModalOpen(false)}
                 />
            )}

        </div>
    );
};

export default Loans;