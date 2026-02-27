import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { LogOut, Wallet } from 'lucide-react';

export const Header: React.FC = () => {
    const { user, signOut } = useAuth();

    return (
        <header className="app-header glass">
            <div className="container">
                <div className="brand">
                    <Wallet className="text-accent-color" style={{ color: 'var(--accent-color)' }} />
                    <span>Smart PG</span>
                </div>

                {user && (
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-secondary hidden sm:inline-block">
                            {user.email}
                        </span>
                        <Button variant="ghost" onClick={signOut} className="gap-2">
                            <LogOut size={16} />
                            <span className="hidden sm:inline-block">Sign Out</span>
                        </Button>
                    </div>
                )}
            </div>
        </header>
    );
};
