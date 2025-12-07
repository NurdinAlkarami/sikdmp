import React, { useState, useRef, useEffect } from 'react';
import { useData } from '../App';
import SavingsProductManagement from './SavingsProductManagement';
import PaymentSettings from './PaymentSettings';

const Settings: React.FC = () => {
    const { settings, updateGeneralSettings } = useData();
    const [activeTab, setActiveTab] = useState('general');
    
    // Local state for form fields
    const [logoPreview, setLogoPreview] = useState<string>('');
    const [coopName, setCoopName] = useState('');
    const [coopAcronym, setCoopAcronym] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setLogoPreview(settings.logo);
        setCoopName(settings.cooperativeName);
        setCoopAcronym(settings.cooperativeAcronym);
    }, [settings, activeTab]);

    const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const newLogo = e.target?.result as string;
                setLogoPreview(newLogo);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveGeneralSettings = () => {
        updateGeneralSettings(coopName, coopAcronym, logoPreview);
        alert('Pengaturan umum berhasil disimpan!');
    };

    const TabButton: React.FC<{ tabName: string; label: string }> = ({ tabName, label }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`px-4 py-2 text-sm font-medium rounded-md ${
                activeTab === tabName
                    ? 'bg-primary-light text-white'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                    <div className="flex space-x-2">
                        <TabButton tabName="general" label="Pengaturan Umum" />
                        <TabButton tabName="savings" label="Jenis Simpanan" />
                        <TabButton tabName="payment" label="Pengaturan Pembayaran" />
                    </div>
                </div>

                {activeTab === 'general' && (
                    <div>
                        <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Pengaturan Umum</h2>
                        <div className="space-y-6">
                            {/* Logo Management */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Logo Koperasi</label>
                                <div className="flex items-center gap-4">
                                    <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-md flex items-center justify-center p-2 border border-gray-200 dark:border-gray-600">
                                        <img src={logoPreview} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                                    </div>
                                    <div>
                                        <input
                                            type="file"
                                            accept="image/png, image/jpeg, image/svg+xml"
                                            ref={fileInputRef}
                                            onChange={handleLogoChange}
                                            className="hidden"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                                        >
                                            Ubah Logo
                                        </button>
                                        <p className="text-xs text-gray-500 mt-1">Gunakan format PNG, JPG, atau SVG.</p>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Cooperative Name */}
                            <div>
                                <label htmlFor="coopName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nama Koperasi</label>
                                <input
                                    id="coopName"
                                    type="text"
                                    value={coopName}
                                    onChange={(e) => setCoopName(e.target.value)}
                                    className="mt-1 w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                                />
                            </div>

                            {/* Cooperative Acronym */}
                             <div>
                                <label htmlFor="coopAcronym" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Singkatan Nama (Sidebar)</label>
                                <input
                                    id="coopAcronym"
                                    type="text"
                                    value={coopAcronym}
                                    onChange={(e) => setCoopAcronym(e.target.value)}
                                    className="mt-1 w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                                />
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                            <button
                                onClick={handleSaveGeneralSettings}
                                className="bg-primary-light hover:bg-red-700 text-white font-bold py-2 px-6 rounded-md transition-colors"
                            >
                                Simpan Perubahan
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'savings' && (
                    <SavingsProductManagement />
                )}

                {activeTab === 'payment' && (
                    <PaymentSettings />
                )}
            </div>
        </div>
    );
};

export default Settings;