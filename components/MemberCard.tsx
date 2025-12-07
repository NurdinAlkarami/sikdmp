
import React from 'react';
import { QRCodeCanvas as QRCode } from 'qrcode.react';
import { Member } from '../types';

interface MemberCardProps {
    member: Member;
    onClose: () => void;
}

const MemberCard: React.FC<MemberCardProps> = ({ member, onClose }) => {
    const memberProfileUrl = `https://sikdmp.id/anggota/${member.memberNumber}`;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 print:bg-transparent print:p-0">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl max-w-lg w-full print:shadow-none print:p-0">
                {/* Card Front */}
                <div id="card-to-print" className="bg-gradient-to-br from-gray-100 to-white dark:from-gray-700 dark:to-gray-800 p-5 rounded-xl relative overflow-hidden shadow-lg" style={{ width: '3.375in', height: '2.125in', fontFamily: "'Inter', sans-serif" }}>
                    <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
                    <div className="relative z-10 flex flex-col justify-between h-full">
                        {/* Header */}
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm font-bold text-red-700 dark:text-red-400" style={{ lineHeight: '1.1' }}>KOPERASI DESA</p>
                                <p className="text-sm font-bold text-gray-800 dark:text-gray-200" style={{ lineHeight: '1.1' }}>MERAH PUTIH</p>
                            </div>
                            <img src={member.photo} alt="Foto Anggota" className="w-16 h-20 object-cover border-2 border-white dark:border-gray-600 rounded-md shadow-sm" />
                        </div>
                        
                        {/* Member Info */}
                        <div className="mt-auto">
                            <p className="text-xs text-gray-500 dark:text-gray-400">Nama Anggota</p>
                            <p className="text-lg font-semibold text-gray-900 dark:text-white tracking-wide">{member.name.toUpperCase()}</p>
                            <div className="flex justify-between items-end mt-2">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Nomor Anggota</p>
                                    <p className="text-xl font-mono font-bold text-gray-800 dark:text-gray-200 tracking-wider">{member.memberNumber}</p>
                                </div>
                                 <QRCode value={memberProfileUrl} size={52} bgColor="#ffffff" fgColor="#000000" level="H" />
                            </div>
                        </div>
                    </div>
                </div>


                <div className="mt-6 flex justify-end space-x-3 print:hidden">
                    <button onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Tutup</button>
                    <button onClick={handlePrint} className="px-4 py-2 rounded-md text-white bg-primary-light hover:bg-red-700">Cetak</button>
                </div>
            </div>
            
            <style>
            {`
                @media print {
                    body > *:not(.fixed) {
                        display: none;
                    }
                    .fixed {
                        position: absolute !important;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                    }
                    #card-to-print {
                        -webkit-print-color-adjust: exact !important;
                        color-adjust: exact !important;
                        box-shadow: none !important;
                    }
                }
            `}
            </style>
        </div>
    );
};

export default MemberCard;
