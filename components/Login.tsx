import React, { useState } from 'react';
import { useData } from '../App';

interface LoginProps {
    onLoginSuccess: () => void;
}

const FlagIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 6" width="36" height="24">
    <rect fill="#E53935" width="9" height="3"/>
    <rect fill="#FFFFFF" y="3" width="9" height="3"/>
  </svg>
);

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
    const { settings } = useData();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        // Mock authentication with new credentials
        if (username.trim() === 'admin' && password.trim() === 'admin123') {
            onLoginSuccess();
        } else {
            setError('Username atau password salah.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 font-sans">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-8 space-y-6">
                <div className="flex flex-col items-center space-y-2">
                    <FlagIcon />
                    <h1 className="text-2xl font-bold text-primary-light dark:text-red-400">{settings.cooperativeAcronym}</h1>
                    <p className="text-gray-600 dark:text-gray-300">Sistem Informasi {settings.cooperativeName}</p>
                </div>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="username" className="text-sm font-medium text-gray-700 dark:text-gray-300">Username</label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            className="mt-1 w-full p-3 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light focus:border-transparent outline-none"
                            placeholder="admin"
                        />
                    </div>
                    <div>
                        <label htmlFor="password"className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="mt-1 w-full p-3 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light focus:border-transparent outline-none"
                            placeholder="admin123"
                        />
                    </div>

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <div>
                        <button type="submit" className="w-full bg-primary-light hover:bg-red-700 text-white font-bold py-3 px-4 rounded-md transition-colors duration-300">
                            Login
                        </button>
                    </div>
                </form>
                <p className="text-xs text-center text-gray-500 dark:text-gray-400">© {new Date().getFullYear()} {settings.cooperativeName}</p>
            </div>
        </div>
    );
};

export default Login;