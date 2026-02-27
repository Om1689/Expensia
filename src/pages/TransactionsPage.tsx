import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Transaction, BillingCycle } from '../types';
import { ArrowDownCircle, ArrowUpCircle, Calendar as CalendarIcon, Filter } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

type FilterType = 'all' | 'today' | 'week' | 'cycle' | 'custom';

export const TransactionsPage: React.FC = () => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [activeCycle, setActiveCycle] = useState<BillingCycle | null>(null);
    const [loading, setLoading] = useState(true);

    const [filter, setFilter] = useState<FilterType>('all');
    const [customDate, setCustomDate] = useState<string>('');

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        setLoading(true);

        const [txRes, cycleRes] = await Promise.all([
            supabase.from('transactions').select('*').order('created_at', { ascending: false }),
            supabase.from('billing_cycles').select('*').eq('is_active', true).limit(1).single()
        ]);

        setTransactions(txRes.data || []);
        if (cycleRes.data) setActiveCycle(cycleRes.data);

        setLoading(false);
    };

    // --- Filtering Logic ---
    const getFilteredTransactions = () => {
        if (filter === 'all') return transactions;

        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

        return transactions.filter(t => {
            const txTime = new Date(t.created_at).getTime();

            if (filter === 'today') {
                return txTime >= startOfToday;
            }
            if (filter === 'week') {
                const startOfWeek = startOfToday - (7 * 24 * 60 * 60 * 1000);
                return txTime >= startOfWeek;
            }
            if (filter === 'cycle') {
                if (!activeCycle) return true; // fallback
                const start = new Date(activeCycle.start_date).getTime();
                const end = new Date(activeCycle.end_date).getTime();
                return txTime >= start && txTime <= end;
            }
            if (filter === 'custom' && customDate) {
                // custom date matching (ignores time)
                const txDateStr = new Date(t.created_at).toISOString().split('T')[0];
                return txDateStr === customDate;
            }

            return true;
        });
    };

    // --- Grouping Logic ---
    const groupTransactionsByDate = (txs: Transaction[]) => {
        const groups: Record<string, Transaction[]> = {};

        txs.forEach(t => {
            // Format to "27 Feb 2026"
            const dateStr = new Date(t.created_at).toLocaleDateString('en-GB', {
                day: '2-digit', month: 'short', year: 'numeric'
            });

            if (!groups[dateStr]) {
                groups[dateStr] = [];
            }
            groups[dateStr].push(t);
        });

        return groups;
    };

    const displayTransactions = getFilteredTransactions();
    const groupedTransactions = groupTransactionsByDate(displayTransactions);

    // Get group headers to render in order of appearance (already sorted desc by SQL)
    const groupedDates = Object.keys(groupedTransactions);

    return (
        <div className="container animate-fade-in pb-16 pt-6">
            <div className="mb-10">
                <h1 className="text-3xl font-bold tracking-tight inline-block relative pb-2 mb-2">
                    Transactions
                    <div className="absolute bottom-0 left-0 w-1/3 h-1 bg-gradient-to-r from-accent to-transparent rounded-full"></div>
                </h1>
                <p className="text-secondary text-base">Detailed history of your deposits and expenses.</p>
            </div>

            <Card className="mb-8 bg-bg-card border-border-color p-4 flex flex-col md:flex-row items-center gap-4">
                <div className="flex items-center gap-2 text-text-secondary mr-auto">
                    <Filter size={18} />
                    <span className="font-medium text-sm">Filter By:</span>
                </div>

                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                    {(['all', 'today', 'week', 'cycle'] as FilterType[]).map(f => (
                        <Button
                            key={f}
                            variant={filter === f ? 'primary' : 'outline'}
                            onClick={() => setFilter(f)}
                            className={`flex-1 md:flex-none py-1.5 px-4 text-xs ${filter === f ? 'shadow-glow-red' : ''}`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </Button>
                    ))}

                    <button
                        onClick={() => setFilter('custom')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-all ${filter === 'custom'
                            ? 'bg-[rgba(255,46,46,0.1)] border-accent text-accent'
                            : 'border-border-color text-text-secondary hover:bg-bg-card-hover'
                            }`}
                    >
                        <CalendarIcon size={14} /> Custom
                    </button>

                    {filter === 'custom' && (
                        <Input
                            type="date"
                            value={customDate}
                            onChange={(e) => setCustomDate(e.target.value)}
                            className="w-full md:w-auto py-1 text-sm h-[34px]"
                        />
                    )}
                </div>
            </Card>

            {
                loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin h-8 w-8 border-4 border-accent-color border-t-transparent rounded-full" style={{ borderColor: 'var(--accent-color)', borderTopColor: 'transparent' }}></div>
                    </div>
                ) : groupedDates.length === 0 ? (
                    <Card className="py-20 text-center text-secondary border-dashed">
                        <p>No transactions found for the selected filter.</p>
                    </Card>
                ) : (
                    <div className="space-y-8">
                        {groupedDates.map(date => (
                            <div key={date}>
                                <div className="flex items-center gap-4 mb-4">
                                    <span className="h-px bg-border-color flex-1"></span>
                                    <span className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                                        {date}
                                    </span>
                                    <span className="h-px bg-border-color flex-1"></span>
                                </div>

                                <div className="flex flex-col gap-3">
                                    {groupedTransactions[date].map(t => (
                                        <div key={t.id} className="flex items-center justify-between p-4 rounded-xl bg-bg-card border border-border-color hover:border-accent/30 transition-all hover:bg-bg-card-hover group">
                                            <div className="flex items-center gap-4">
                                                <div className={`p-2.5 rounded-full ${t.type === 'deposit' ? 'bg-[rgba(16,185,129,0.1)] text-success' : 'bg-[rgba(255,46,46,0.1)] text-danger'}`}>
                                                    {t.type === 'deposit' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-text-primary text-sm tracking-wide">{t.title}</p>
                                                    {t.type === 'expense' && (
                                                        <p className="text-xs text-secondary mt-0.5">
                                                            <span className="px-2 py-0.5 rounded-full bg-border-color/50 text-[10px] uppercase font-medium tracking-wider">{t.category}</span>
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className={`font-bold tracking-tight ${t.type === 'deposit' ? 'text-success' : 'text-danger group-hover:text-glow'}`}>
                                                {t.type === 'deposit' ? '+' : '-'}₹{Number(t.amount).toFixed(0)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )
            }
        </div >
    );
};
