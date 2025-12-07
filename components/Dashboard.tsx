import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../App';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Page } from '../types';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactElement; onClick?: () => void }> = ({ title, value, icon, onClick }) => (
    <div 
      onClick={onClick} 
      className={`bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md flex items-center space-x-4 transition-transform hover:scale-105 ${onClick ? 'cursor-pointer' : ''}`}
    >
        <div className="p-3 bg-red-100 dark:bg-primary-dark rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
        </div>
    </div>
);

interface DashboardProps {
    setCurrentPage: (page: Page) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setCurrentPage }) => {
    const { summary, members, dusunList } = useData();
    const [isFabMenuOpen, setFabMenuOpen] = useState(false);
    const fabRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (fabRef.current && !fabRef.current.contains(event.target as Node)) {
                setFabMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
    };

    const chartData = dusunList.map(dusun => ({
        name: dusun.name,
        'Jumlah Anggota': members.filter(member => member.dusun === dusun.name).length,
    }));

    // FIX: Changed JSX.Element to React.ReactElement to fix "Cannot find namespace 'JSX'" error.
    const FabAction: React.FC<{ label: string; icon: React.ReactElement; onClick: () => void }> = ({ label, icon, onClick }) => (
        <div className="flex items-center justify-end group" onClick={onClick}>
            <span className="bg-white dark:bg-gray-700 text-sm font-semibold px-3 py-1 rounded-md shadow-sm mr-4 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{label}</span>
            <button className="w-12 h-12 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                {icon}
            </button>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Anggota" value={summary.totalMembers.toString()} icon={<UsersIcon />} onClick={() => setCurrentPage('members')} />
                <StatCard title="Total Simpanan" value={formatCurrency(summary.totalSavings)} icon={<SavingsIcon />} onClick={() => setCurrentPage('savings')} />
                <StatCard title="Total Pinjaman" value={formatCurrency(summary.totalLoans)} icon={<LoanIcon />} onClick={() => setCurrentPage('loans')} />
                <StatCard title="SHU Bulan Ini" value={formatCurrency(summary.shu)} icon={<SHUIcon />} />
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Anggota per Wilayah</h2>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(30, 41, 59, 0.9)',
                                    borderColor: '#374151',
                                    color: '#f3f4f6',
                                    borderRadius: '0.5rem',
                                }}
                            />
                            <Legend />
                            <Bar dataKey="Jumlah Anggota" fill="#E53935" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

             {/* Floating Action Button */}
            <div ref={fabRef} className="fixed bottom-8 right-8 z-20">
                <div className={`flex flex-col items-end space-y-3 transition-all duration-300 ease-in-out ${isFabMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
                   <FabAction label="Buat Pinjaman" icon={<LoanIconFab />} onClick={() => setCurrentPage('loans')} />
                   <FabAction label="Setor Tunai" icon={<SavingsIconFab />} onClick={() => setCurrentPage('savings')} />
                   <FabAction label="Tambah Anggota Baru" icon={<AddUserIconFab />} onClick={() => setCurrentPage('members')} />
                </div>
                <button
                    onClick={() => setFabMenuOpen(prev => !prev)}
                    className="w-16 h-16 bg-primary-light text-white rounded-full flex items-center justify-center shadow-lg mt-4 hover:bg-red-700 transition-transform transform hover:scale-110"
                    aria-expanded={isFabMenuOpen}
                    aria-label="Toggle action menu"
                >
                    <svg className={`w-8 h-8 transition-transform duration-300 ${isFabMenuOpen ? 'rotate-45' : 'rotate-0'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v12m6-6H6" />
                    </svg>
                </button>
            </div>
        </div>
    );
};


const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-light dark:text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.28-1.254-.743-1.667M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.28-1.254.743-1.667M12 12a4 4 0 100-8 4 4 0 000 8zm0 0c1.657 0 3 2.239 3 5s-1.343 5-3 5-3-2.239-3-5 1.343-5 3-5z" /></svg>;
const SavingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-light dark:text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>;
const LoanIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-light dark:text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9.5V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4l-2 2h14l-2-2z" /></svg>;
const SHUIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-light dark:text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;

// FAB Icons
const AddUserIconFab = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-light dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>;
const SavingsIconFab = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const LoanIconFab = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9.5V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4l-2 2h14l-2-2z" /></svg>;

export default Dashboard;