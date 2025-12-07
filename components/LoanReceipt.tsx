import React from 'react';
import { QRCodeCanvas as QRCode } from 'qrcode.react';
import { Member, Transaction, LoanAccount } from '../types';
import { useData } from '../App';

interface LoanReceiptProps {
    transaction: Transaction;
    member: Member;
    loan: LoanAccount;
    onClose: () => void;
}

const FlagIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 6" width="36" height="24">
    <rect fill="#E53935" width="9" height="3"/>
    <rect fill="#FFFFFF" y="3" width="9" height="3"/>
  </svg>
);


const LoanReceipt: React.FC<LoanReceiptProps> = ({ transaction, member, loan, onClose }) => {
    const { loanProducts } = useData();
    const loanProduct = loanProducts.find(p => p.id === loan.productId);
    
    const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });

    const handlePrint = () => {
        const printContents = document.getElementById('receipt-to-print')?.innerHTML;
        const originalContents = document.body.innerHTML;
        if (printContents) {
            document.body.innerHTML = printContents;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-sm">
                <div id="receipt-to-print" className="text-black p-2 font-mono text-xs">
                    <div className="text-center mb-2">
                        <div className="flex items-center justify-center">
                            <FlagIcon />
                            <div className="ml-2 text-left">
                                <p className="font-bold leading-tight">KOPERASI DESA MERAH PUTIH</p>
                                <p className="text-[10px] leading-tight">Desa Merah Putih, Kec. Merdeka</p>
                            </div>
                        </div>
                        <hr className="border-dashed border-black my-2"/>
                        <p className="font-bold">BUKTI PEMBAYARAN ANGSURAN</p>
                    </div>
                    <table className="w-full">
                        <tbody>
                            <tr><td className="w-1/3">ID Transaksi</td><td>: {transaction.id}</td></tr>
                            <tr><td>Tanggal</td><td>: {formatDate(transaction.date)}</td></tr>
                            <tr><td>Nama Anggota</td><td>: {member.name}</td></tr>
                            <tr><td>No. Anggota</td><td>: {member.memberNumber}</td></tr>
                        </tbody>
                    </table>
                    <hr className="border-dashed border-black my-2"/>
                    <div className="text-center">
                        <p className="uppercase">PEMBAYARAN ANGSURAN</p>
                        <p>Pinjaman: {loanProduct?.name}</p>
                        <p className="text-lg font-bold my-1">{formatCurrency(transaction.amount)}</p>
                        <p className="text-[11px]">({transaction.notes})</p>
                    </div>
                    <hr className="border-dashed border-black my-2"/>
                    <table>
                        <tbody>
                            <tr><td className="w-1/3">Sisa Pokok</td><td>: {formatCurrency(transaction.balanceAfter)}</td></tr>
                            <tr><td>Petugas</td><td>: {transaction.officer}</td></tr>
                        </tbody>
                    </table>
                    <div className="flex justify-between items-end mt-4">
                         <div className="text-center">
                            <p>Terima Kasih</p>
                            <p>siKDMP &copy; {new Date().getFullYear()}</p>
                        </div>
                         <QRCode value={`https://sikdmp.id/verify/${transaction.id}`} size={48} />
                    </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Tutup</button>
                    <button onClick={handlePrint} className="px-4 py-2 rounded-md text-white bg-primary-light hover:bg-red-700">Cetak</button>
                </div>
            </div>
        </div>
    );
};

export default LoanReceipt;