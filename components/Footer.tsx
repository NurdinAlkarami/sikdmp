
import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="text-center text-sm text-gray-500 dark:text-gray-400 py-4 mt-auto border-t border-gray-200 dark:border-gray-700">
            <p>Sistem Informasi Koperasi Desa Merah Putih (siKDMP)</p>
            <p>&copy; {new Date().getFullYear()} Hak Cipta Dilindungi.</p>
        </footer>
    );
};

export default Footer;
