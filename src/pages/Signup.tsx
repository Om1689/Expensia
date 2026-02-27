import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export const Signup: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const navigate = useNavigate();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            // For this app we don't require email verification so they might be logged in immediately.
            navigate('/');
        }
    };

    return (
        <div className="container flex items-center justify-center min-h-[80vh]">
            <Card className="w-full max-w-md animate-fade-in glass">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold mb-2">Create Account</h1>
                    <p className="text-secondary">Sign up to start tracking your expenses</p>
                </div>

                <form onSubmit={handleSignup} className="flex flex-col gap-4">
                    {error && (
                        <div className="p-3 rounded-md text-danger text-sm" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                            {error}
                        </div>
                    )}

                    <Input
                        label="Email Address"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="you@example.com"
                    />

                    <Input
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        minLength={6}
                    />

                    <Button type="submit" fullWidth isLoading={loading} className="mt-4">
                        Sign Up
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm text-secondary">
                    Already have an account?{' '}
                    <Link to="/login" className="font-medium" style={{ color: 'var(--accent-color)' }}>
                        Sign in
                    </Link>
                </div>
            </Card>
        </div>
    );
};
