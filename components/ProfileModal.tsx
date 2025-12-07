import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../App';

interface ProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
    const { user, updateUserProfile } = useData();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [photo, setPhoto] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);


    useEffect(() => {
        if (user && isOpen) {
            setName(user.name);
            setEmail(user.email);
            setPhoto(user.photo);
        }
    }, [user, isOpen]);

    if (!isOpen) return null;
    
    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setPhoto(event.target?.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (updateUserProfile(name, email, photo)) {
            alert('Profil berhasil diperbarui.');
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6">Kelola Profil</h2>
                <form onSubmit={handleSubmit}>
                    <div className="flex flex-col items-center mb-6">
                        <img src={photo} alt="User" className="w-24 h-24 rounded-full object-cover mb-4 border-2 border-primary-light" />
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="text-sm text-primary-light hover:underline">
                            Ganti Foto
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*"/>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="name" className="block mb-2 font-medium">Nama</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label htmlFor="email" className="block mb-2 font-medium">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-2 border rounded-md bg-transparent dark:border-gray-600"
                            required
                        />
                    </div>
                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">
                            Batal
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-md text-white bg-primary-light hover:bg-red-700">
                            Simpan Perubahan
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProfileModal;