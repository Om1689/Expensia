import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Archive, RefreshCw, Trash2, Calendar, ArrowRight, Wallet, Target } from 'lucide-react';
import type { Cycle } from '../types';

export const ArchivePage: React.FC = () => {
    const { user } = useAuth();
    const [archivedCycles, setArchivedCycles] = useState<Cycle[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            fetchArchivedCycles();
        }
    }, [user]);

    const fetchArchivedCycles = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('cycles')
            .select('*')
            .order('created_at', { ascending: false });

        setArchivedCycles(data || []);
        setLoading(false);
    };

    const handleRestoreCycle = async (cycleId: string) => {
        if (!confirm('Are you sure you want to restore this cycle? It will become your active dashboard again.')) return;
        setActionLoadingId(cycleId);

        // 1. Deactivate any currently active billing_cycle tracker
        await supabase
            .from('billing_cycles')
            .update({ is_active: false })
            .eq('is_active', true);

        // 2. Set this historic cycle as active
        const { error: activeError } = await supabase
            .from('billing_cycles')
            .insert([{
                user_id: user?.id,
                start_date: new Date().toISOString(),
                end_date: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                is_active: true
            }]);

        if (activeError) {
            alert('Failed to override active cycle tracker.');
        }

        // 3. Restore all transactions mapping to this cycle
        const { error: restoreError } = await supabase
            .from('transactions')
            .update({ is_archived: false })
            .eq('cycle_id', cycleId);

        if (restoreError) {
            alert(restoreError.message);
        } else {
            alert('Cycle transactions restored successfully!');
        }

        // Re-sync
        fetchArchivedCycles();
        setActionLoadingId(null);
    };

    const handleDeleteCycle = async (cycleId: string) => {
        if (!confirm('WARNING: Are you absolutely sure? This will PERMANENTLY delete the cycle record. (Transactions remain preserved.)')) return;
        setActionLoadingId(cycleId);

        await supabase.from('cycles').delete().eq('id', cycleId);
        fetchArchivedCycles();
        setActionLoadingId(null);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    return (
        <div className="container animate-fade-in pb-16 pt-6">
            <div className="mb-10">
                <h1 className="text-3xl font-bold tracking-tight inline-block relative pb-2 mb-2">
                    Financial Archive
                    <div className="absolute bottom-0 left-0 w-1/3 h-1 bg-gradient-to-r from-accent to-transparent rounded-full"></div>
                </h1>
                <p className="text-secondary text-base">Review or restore your past completion cycles securely.</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin h-8 w-8 border-4 border-accent-color border-t-transparent rounded-full" style={{ borderColor: 'var(--accent-color)', borderTopColor: 'transparent' }}></div>
                </div>
            ) : archivedCycles.length === 0 ? (
                <Card className="bg-bg-card border-border-color py-12 flex flex-col items-center justify-center text-center">
                    <div className="p-4 rounded-full bg-[rgba(255,255,255,0.02)] text-text-muted mb-4">
                        <Archive size={48} strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">Safe and Clean</h3>
                    <p className="text-text-secondary max-w-sm">
                        You have no archived cycles yet. End an active cycle from your dashboard to store historical records safely here.
                    </p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {archivedCycles.map((cycle) => (
                        <Card key={cycle.id} className="bg-bg-card border-border-color flex flex-col relative group transition-all duration-300 hover:border-accent/40">
                            {/* Header row */}
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-2 text-text-secondary text-sm font-medium">
                                    <Calendar size={16} />
                                    <span>{formatDate(cycle.start_date)}</span>
                                    <ArrowRight size={14} className="opacity-50" />
                                    <span>{formatDate(cycle.end_date)}</span>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-4 mb-6 relative z-10">
                                <div className="bg-[#0a0a0a] border border-[#ffffff0a] p-3 rounded-xl flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-[rgba(16,185,129,0.1)] text-success">
                                        <Wallet size={16} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-text-secondary">Deposited</p>
                                        <p className="text-sm font-bold text-success font-mono">₹{cycle.total_deposit}</p>
                                    </div>
                                </div>
                                <div className="bg-[#0a0a0a] border border-[#ffffff0a] p-3 rounded-xl flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-[rgba(239,68,68,0.1)] text-danger">
                                        <Target size={16} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-text-secondary">Expenses</p>
                                        <p className="text-sm font-bold text-danger font-mono">₹{cycle.total_spent}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Savings transfer highlight */}
                            <div className="mb-6 p-4 rounded-xl bg-gradient-to-br from-[#121212] to-[#0a0a0a] border border-accent/20 flex flex-col items-center justify-center relative overflown-hidden">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-[20px] -mt-10 -mr-10"></div>
                                <p className="text-xs text-text-secondary uppercase tracking-widest font-semibold mb-1">Savings Capital</p>
                                <p className="text-2xl font-black text-white glow-text-sm">₹{cycle.savings_transferred}</p>
                            </div>

                            {/* Footer Actions */}
                            <div className="mt-auto flex items-center gap-3 border-t border-[#ffffff08] pt-4">
                                <Button
                                    variant="outline"
                                    onClick={() => handleRestoreCycle(cycle.id)}
                                    isLoading={actionLoadingId === cycle.id}
                                    className="flex-1 text-xs py-2 bg-[rgba(255,255,255,0.03)] border-transparent hover:border-accent hover:text-accent transition-colors gap-2"
                                >
                                    <RefreshCw size={14} /> Restore
                                </Button>
                                <button
                                    onClick={() => handleDeleteCycle(cycle.id)}
                                    disabled={actionLoadingId === cycle.id}
                                    className="p-2.5 rounded-xl border border-transparent text-text-muted hover:bg-[rgba(239,68,68,0.1)] hover:text-danger hover:border-danger/30 transition-all focus:outline-none"
                                    title="Permanently remove cycle record"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};
