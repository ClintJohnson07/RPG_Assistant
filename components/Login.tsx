import React, { useState } from 'react';
import { signUp, signIn } from '../services/firebaseService';

export const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSigningUp, setIsSigningUp] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAuthAction = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        try {
            if (isSigningUp) {
                await signUp(email, password);
            } else {
                await signIn(email, password);
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="flex items-center justify-center h-screen bg-brand-bg">
            <div className="w-full max-w-md p-8 space-y-6 bg-brand-surface rounded-lg shadow-lg border border-white/10">
                <h1 className="text-3xl font-serif text-center text-brand-primary-light">
                    RPG Assistant
                </h1>
                <form onSubmit={handleAuthAction} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="text-sm font-bold text-gray-400 block">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full p-2 mt-1 text-gray-100 bg-brand-bg border border-gray-600 rounded-md focus:border-brand-primary focus:ring focus:ring-brand-primary focus:ring-opacity-50"
                        />
                    </div>
                    <div>
                        <label htmlFor="password"className="text-sm font-bold text-gray-400 block">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full p-2 mt-1 text-gray-100 bg-brand-bg border border-gray-600 rounded-md focus:border-brand-primary focus:ring focus:ring-brand-primary focus:ring-opacity-50"
                        />
                    </div>
                     {error && <p className="text-sm text-red-400">{error}</p>}
                    <div>
                        <button type="submit" className="w-full px-4 py-2 text-white bg-brand-primary rounded-md hover:bg-brand-primary-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary focus:ring-offset-brand-surface">
                            {isSigningUp ? 'Sign Up' : 'Sign In'}
                        </button>
                    </div>
                </form>
                <p className="text-sm text-center text-gray-400">
                    {isSigningUp ? 'Already have an account?' : "Don't have an account?"}
                    <button onClick={() => setIsSigningUp(!isSigningUp)} className="font-medium text-brand-primary-light hover:underline ml-1">
                        {isSigningUp ? 'Sign In' : 'Sign Up'}
                    </button>
                </p>
            </div>
        </div>
    );
};