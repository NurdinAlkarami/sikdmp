import React, { useState, useEffect, useRef } from 'react';
import { Page } from '../types';
import ProfileModal from './ProfileModal';
import ChangePasswordModal from './ChangePasswordModal';
import { useData } from '../App';

interface HeaderProps {
    currentPage: Page;
    theme: string;
    toggleTheme: () => void;
    onMenuClick: () => void;
    onLogout: () => void;
}

const pageTitles: { [key in Page]: string } = {
    dashboard: 'Dashboard',
    members: 'Manajemen Anggota',
    savings: 'Manajemen Simpanan',
    loans: 'Manajemen Pinjaman',
    accounting: 'Akuntansi',
    reports: 'Laporan',
    structure: 'Struktur Wilayah',
    settings: 'Pengaturan',
    businessUnits: 'Unit Usaha',
};

const mockNotifications = [
    { id: 1, text: 'Anggota baru "Joko Widodo" berhasil ditambahkan.', time: '10 menit lalu' },
    { id: 2, text: 'Laporan bulanan Juni 2024 telah dibuat.', time: '2 jam lalu' },
    { id: 3, text: 'Transaksi setoran dari "Siti Aminah" sebesar Rp 500.000.', time: '1 hari lalu' },
];

const Header: React.FC<HeaderProps> = ({ currentPage, theme, toggleTheme, onMenuClick, onLogout }) => {
    const { user } = useData();
    const [isProfileOpen, setProfileOpen] = useState(false);
    const [isNotificationOpen, setNotificationOpen] = useState(false);
    const [isProfileModalOpen, setProfileModalOpen] = useState(false);
    const [isPasswordModalOpen, setPasswordModalOpen] = useState(false);

    const profileMenuRef = useRef<HTMLDivElement>(null);
    const notificationMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
                setProfileOpen(false);
            }
            if (notificationMenuRef.current && !notificationMenuRef.current.contains(event.target as Node)) {
                setNotificationOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <>
            <header className="flex justify-between items-center p-4 sm:p-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <div className="flex items-center">
                    <button 
                        onClick={onMenuClick} 
                        className="md:hidden mr-4 p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light dark:focus:ring-offset-gray-800"
                        aria-label="Open sidebar"
                    >
                        <MenuIcon className="h-6 w-6" />
                    </button>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{pageTitles[currentPage]}</h1>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light dark:focus:ring-offset-gray-800"
                        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                    >
                        {theme === 'light' ? <MoonIcon className="h-6 w-6" /> : <SunIcon className="h-6 w-6" />}
                    </button>
                    
                    <div className="relative" ref={notificationMenuRef}>
                        <button onClick={() => setNotificationOpen(prev => !prev)} className="relative p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light dark:focus:ring-offset-gray-800" aria-label="View notifications">
                            <BellIcon className="h-6 w-6" />
                            <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>
                            <span className="sr-only">Notifications</span>
                        </button>
                        {isNotificationOpen && (
                            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-md shadow-lg z-20 ring-1 ring-black ring-opacity-5">
                                <div className="p-3 font-semibold border-b border-gray-200 dark:border-gray-700">Notifikasi</div>
                                <ul>
                                    {mockNotifications.map(notif => (
                                        <li key={notif.id} className="p-3 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <p className="text-sm">{notif.text}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{notif.time}</p>
                                        </li>
                                    ))}
                                </ul>
                                <div className="p-2 text-center">
                                    <a href="#" className="text-sm text-primary-light dark:text-red-400 font-medium">Lihat Semua Notifikasi</a>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="relative" ref={profileMenuRef}>
                        <button
                            onClick={() => setProfileOpen(prev => !prev)}
                            className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 overflow-hidden block focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light dark:focus:ring-offset-gray-800"
                            aria-expanded={isProfileOpen}
                            aria-haspopup="true"
                        >
                        <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                        </button>
                        {isProfileOpen && (
                            <div 
                                className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-20 ring-1 ring-black ring-opacity-5"
                                role="menu"
                                aria-orientation="vertical"
                                aria-labelledby="user-menu-button"
                            >
                                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                                </div>
                                <div className="py-1">
                                    <a href="#" onClick={(e) => { e.preventDefault(); setProfileModalOpen(true); setProfileOpen(false); }} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700" role="menuitem"><UserCircleIcon className="mr-3" /> Kelola Profil</a>
                                    <a href="#" onClick={(e) => { e.preventDefault(); setPasswordModalOpen(true); setProfileOpen(false); }} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700" role="menuitem"><KeyIcon className="mr-3" /> Ganti Password</a>
                                </div>
                                <div className="py-1">
                                    <a href="#" onClick={(e) => { e.preventDefault(); onLogout(); }} className="flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium" role="menuitem"><LogoutIcon className="mr-3" /> Logout</a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>
            <ProfileModal isOpen={isProfileModalOpen} onClose={() => setProfileModalOpen(false)} />
            <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setPasswordModalOpen(false)} />
        </>
    );
};

const SunIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
const MoonIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>;
const MenuIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>;
const BellIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
const UserCircleIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const KeyIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H5v-2H3v-2H1v-4a6 6 0 017.743-5.743z" /></svg>;
const LogoutIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;

export default Header;