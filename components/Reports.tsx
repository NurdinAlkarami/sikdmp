import React, { useState, useMemo } from 'react';
import { useData } from '../App';
import { GeneralTransaction } from '../types';

type ReportData = ReturnType<ReturnType<typeof useData>['getFinancialReport']>;

const Reports: React.FC = () => {
    const { settings, getFinancialReport } = useData();
    const [reportType, setReportType] = useState<'monthly' | 'yearly'>('monthly');
    const [year, setYear] = useState(new Date().getFullYear());
    const [month, setMonth] = useState(new Date().getMonth());
    
    const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
    const months = Array.from({ length: 12 }, (_, i) => ({
        value: i,
        label: new Date(0, i).toLocaleString('id-ID', { month: 'long' }),
    }));

    const reportData = useMemo<ReportData | null>(() => {
        let startDate: Date;
        let endDate: Date;

        if (reportType === 'yearly') {
            startDate = new Date(year, 0, 1);
            endDate = new Date(year, 11, 31, 23, 59, 59);
        } else {
            startDate = new Date(year, month, 1);
            endDate = new Date(year, month + 1, 0, 23, 59, 59);
        }

        return getFinancialReport(startDate, endDate);
    }, [reportType, year, month, getFinancialReport]);

    const handlePrint = () => {
        window.print();
    };
    
    const handleExportCsv = () => {
        if (!reportData) {
            alert("Tidak ada data untuk diekspor.");
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        const title = reportType === 'monthly'
            ? `Laporan Keuangan ${months[month].label} ${year}`
            : `Laporan Keuangan Tahunan ${year}`;

        const createSection = (title: string, headers: string[], rows: (string|number)[][]) => {
            return [
                title,
                headers.join(','),
                ...rows.map(row => row.map(item => `"${String(item).replace(/"/g, '""')}"`).join(','))
            ].join('\n') + '\n\n';
        };

        let csvString = `${title}\n"Periode","${reportData.period.start} - ${reportData.period.end}"\n\n`;
        
        csvString += createSection("RINGKASAN KEANGGOTAAN", ['Keterangan', 'Jumlah'], [
            ['Anggota Awal Periode', reportData.membership.start],
            ['Anggota Masuk', reportData.membership.joined],
            ['Anggota Keluar', reportData.membership.left],
            ['Anggota Akhir Periode', reportData.membership.end],
        ]);

        csvString += createSection("LAPORAN POSISI KEUANGAN (NERACA)", ['Keterangan', 'Jumlah'], [
            ['ASET', ''],
            ['  Kas & Bank', reportData.balanceSheet.assets.cashAndBank],
            ['  Piutang Pinjaman', reportData.balanceSheet.assets.loansReceivable],
            ['TOTAL ASET', reportData.balanceSheet.assets.total],
            ['KEWAJIBAN & EKUITAS', ''],
            ['  Simpanan Pokok', reportData.balanceSheet.liabilitiesAndEquity.principalSavings],
            ['  Simpanan Wajib', reportData.balanceSheet.liabilitiesAndEquity.mandatorySavings],
            ['  Simpanan Sukarela', reportData.balanceSheet.liabilitiesAndEquity.voluntarySavings],
            ['  SHU Periode Berjalan', reportData.balanceSheet.liabilitiesAndEquity.periodSHU],
            ['TOTAL KEWAJIBAN & EKUITAS', reportData.balanceSheet.liabilitiesAndEquity.total],
        ]);
        
        const incomeRows: (string|number)[][] = [
            ['PENDAPATAN USAHA', ''],
            ...reportData.incomeStatement.income.byUnit.map(unit => [`  Pendapatan - ${unit.unitName}`, unit.total]),
            ['TOTAL PENDAPATAN', reportData.incomeStatement.income.total],
            ['BEBAN USAHA', ''],
            ...reportData.incomeStatement.expense.transactions.map(tx => [`  ${tx.description}`, tx.entries.find(e => e.accountCode.startsWith('5'))?.debit || 0]),
            ['TOTAL BEBAN', reportData.incomeStatement.expense.total],
            ['SISA HASIL USAHA (SHU)', reportData.incomeStatement.shu],
        ];
        csvString += createSection("PERHITUNGAN SISA HASIL USAHA (SHU)", ['Keterangan', 'Jumlah'], incomeRows);

        const encodedUri = encodeURI(csvContent + csvString);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        const fileName = `laporan_keuangan_${year}_${reportType === 'monthly' ? (month + 1).toString().padStart(2, '0') : 'tahunan'}.csv`;
        link.setAttribute("download", fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

    return (
        <div className="space-y-6">
            {/* Controls */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md flex flex-wrap items-center gap-4 print:hidden">
                <h2 className="text-xl font-bold">Buat Laporan</h2>
                <select value={reportType} onChange={e => setReportType(e.target.value as any)} className="p-2 border rounded-md bg-transparent dark:border-gray-600">
                    <option value="monthly">Laporan Bulanan</option>
                    <option value="yearly">Laporan Tahunan</option>
                </select>
                {reportType === 'monthly' && (
                    <select value={month} onChange={e => setMonth(parseInt(e.target.value))} className="p-2 border rounded-md bg-transparent dark:border-gray-600">
                        {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                )}
                <select value={year} onChange={e => setYear(parseInt(e.target.value))} className="p-2 border rounded-md bg-transparent dark:border-gray-600">
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <div className="flex-grow"></div>
                <div className="flex gap-2">
                    <button onClick={handleExportCsv} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md">
                        Export Data (CSV)
                    </button>
                    <button onClick={handlePrint} className="bg-primary-light hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md">
                        Cetak Laporan
                    </button>
                </div>
            </div>

            {/* Report Display */}
            <div id="report-print-area" className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md">
                {reportData && (
                    <div className="text-black dark:text-white prose dark:prose-invert max-w-none">
                        {/* Header */}
                        <div className="text-center border-b-2 border-black dark:border-white pb-2 mb-6">
                            <img src={settings.logo} alt="Logo" className="mx-auto h-16 w-auto mb-2" />
                            <h1 className="text-2xl font-bold uppercase m-0">{settings.cooperativeName}</h1>
                            <h2 className="text-xl font-semibold m-0">{reportType === 'monthly' ? `LAPORAN KEUANGAN BULAN ${months[month].label.toUpperCase()}` : 'LAPORAN KEUANGAN TAHUNAN'} {year}</h2>
                            <p className="text-sm m-0">Periode: {reportData.period.start} - {reportData.period.end}</p>
                        </div>

                        {/* Membership Summary */}
                        <h3 className="font-bold text-lg mt-6 mb-2">A. RINGKASAN KEANGGOTAAN</h3>
                        <table className="w-full text-sm">
                            <tbody>
                                <tr><td className="w-2/3 py-1">Jumlah Anggota Awal Periode</td><td className="text-right">{reportData.membership.start} orang</td></tr>
                                <tr><td className="py-1">Jumlah Anggota Masuk</td><td className="text-right">{reportData.membership.joined} orang</td></tr>
                                <tr><td className="py-1">Jumlah Anggota Keluar</td><td className="text-right">{reportData.membership.left} orang</td></tr>
                                <tr className="font-semibold border-t"><td className="py-1">Jumlah Anggota Akhir Periode</td><td className="text-right">{reportData.membership.end} orang</td></tr>
                            </tbody>
                        </table>
                        
                        {/* Balance Sheet */}
                        <h3 className="font-bold text-lg mt-6 mb-2">B. LAPORAN POSISI KEUANGAN (NERACA)</h3>
                        <table className="w-full text-sm">
                            <thead><tr><th className="text-left py-1">ASET</th><th className="text-right"></th></tr></thead>
                            <tbody>
                                <tr><td className="pl-4 py-1">Kas & Bank</td><td className="text-right">{formatCurrency(reportData.balanceSheet.assets.cashAndBank)}</td></tr>
                                <tr><td className="pl-4 py-1">Piutang Pinjaman</td><td className="text-right">{formatCurrency(reportData.balanceSheet.assets.loansReceivable)}</td></tr>
                                <tr className="font-semibold border-t"><td className="py-1">TOTAL ASET</td><td className="text-right">{formatCurrency(reportData.balanceSheet.assets.total)}</td></tr>
                            </tbody>
                             <thead><tr><th className="text-left pt-4 pb-1">KEWAJIBAN & EKUITAS</th><th></th></tr></thead>
                            <tbody>
                                <tr><td className="pl-4 py-1">Simpanan Pokok</td><td className="text-right">{formatCurrency(reportData.balanceSheet.liabilitiesAndEquity.principalSavings)}</td></tr>
                                <tr><td className="pl-4 py-1">Simpanan Wajib</td><td className="text-right">{formatCurrency(reportData.balanceSheet.liabilitiesAndEquity.mandatorySavings)}</td></tr>
                                <tr><td className="pl-4 py-1">Simpanan Sukarela</td><td className="text-right">{formatCurrency(reportData.balanceSheet.liabilitiesAndEquity.voluntarySavings)}</td></tr>
                                <tr><td className="pl-4 py-1">SHU Periode Berjalan</td><td className="text-right">{formatCurrency(reportData.balanceSheet.liabilitiesAndEquity.periodSHU)}</td></tr>
                                <tr className="font-semibold border-t"><td className="py-1">TOTAL KEWAJIBAN & EKUITAS</td><td className="text-right">{formatCurrency(reportData.balanceSheet.liabilitiesAndEquity.total)}</td></tr>
                            </tbody>
                        </table>
                        
                        {/* Income Statement */}
                        <h3 className="font-bold text-lg mt-6 mb-2">C. PERHITUNGAN SISA HASIL USAHA (SHU)</h3>
                         <table className="w-full text-sm">
                            <thead><tr><th className="text-left py-1">PENDAPATAN USAHA</th><th></th></tr></thead>
                            <tbody>
                                {reportData.incomeStatement.income.byUnit.map(unit => (
                                    <tr key={unit.unitId}>
                                        <td className="pl-4 py-1">Pendapatan - {unit.unitName}</td>
                                        <td className="text-right">{formatCurrency(unit.total)}</td>
                                    </tr>
                                ))}
                                <tr className="font-semibold border-t"><td className="py-1">TOTAL PENDAPATAN</td><td className="text-right">{formatCurrency(reportData.incomeStatement.income.total)}</td></tr>
                            </tbody>
                             <thead><tr><th className="text-left pt-4 pb-1">BEBAN USAHA</th><th></th></tr></thead>
                            <tbody>
                                {reportData.incomeStatement.expense.transactions.map(tx => (
                                    <tr key={tx.id}>
                                        <td className="pl-4 py-1">{tx.description}</td>
                                        <td className="text-right">{formatCurrency(tx.entries.find(e => e.accountCode.startsWith('5'))?.debit || 0)}</td>
                                    </tr>
                                ))}
                                <tr className="font-semibold border-t"><td className="py-1">TOTAL BEBAN</td><td className="text-right">{formatCurrency(reportData.incomeStatement.expense.total)}</td></tr>
                            </tbody>
                            <tfoot>
                                <tr className="font-bold text-base border-t-2 border-black dark:border-white"><td className="pt-2">SISA HASIL USAHA (SHU)</td><td className="text-right pt-2">{formatCurrency(reportData.incomeStatement.shu)}</td></tr>
                            </tfoot>
                        </table>

                        {/* Signatures */}
                        <div className="mt-16 grid grid-cols-3 gap-8 text-center text-sm">
                            <div>
                                <p className="font-semibold">Ketua Koperasi</p>
                                <div className="mt-16 border-b border-black dark:border-white">(______________________)</div>
                            </div>
                            <div>
                                <p className="font-semibold">Sekretaris</p>
                                <div className="mt-16 border-b border-black dark:border-white">(______________________)</div>
                            </div>
                            <div>
                                <p className="font-semibold">Bendahara</p>
                                <div className="mt-16 border-b border-black dark:border-white">(______________________)</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            <style>
            {`
                @media print {
                    .prose {
                        font-size: 10pt;
                    }
                    .prose h1 { font-size: 16pt; }
                    .prose h2 { font-size: 14pt; }
                    .prose h3 { font-size: 12pt; }
                }
            `}
            </style>
        </div>
    );
};

export default Reports;