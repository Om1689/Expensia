import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Transaction, BudgetLimit, BillingCycle } from '../types';
import { BudgetLimits } from '../components/dashboard/BudgetLimits';

export const BudgetPage: React.FC = () => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [budgetLimits, setBudgetLimits] = useState<BudgetLimit[]>([]);
    const [activeCycle, setActiveCycle] = useState<BillingCycle | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchBudgetData();
        }
    }, [user]);

    const fetchBudgetData = async () => {
        setLoading(true);

        const [txRes, limitsRes, cycleRes] = await Promise.all([
            supabase.from('transactions').select('*').order('created_at', { ascending: false }),
            supabase.from('budget_limits').select('*').order('created_at', { ascending: false }),
            supabase.from('billing_cycles').select('*').eq('is_active', true).limit(1).single()
        ]);

        setTransactions(txRes.data || []);
        setBudgetLimits(limitsRes.data || []);
        if (cycleRes.data) setActiveCycle(cycleRes.data);

        setLoading(false);
    };

    const handleAddLimit = async (category: string, limit_amount: number) => {
        const { error } = await supabase.from('budget_limits').upsert(
            { user_id: user?.id, category, limit_amount },
            { onConflict: 'user_id, category' }
        );
        if (!error) {
            fetchBudgetData();
            return true;
        }
        alert(error.message);
        return false;
    };

    const handleDeleteLimit = async (id: string) => {
        await supabase.from('budget_limits').delete().eq('id', id);
        fetchBudgetData();
    };

    // Filter by Active Cycle
    const currentCycleTransactions = transactions.filter(t => {
        if (!activeCycle) return false;
        const txDate = new Date(t.created_at).getTime();
        const start = new Date(activeCycle.start_date).getTime();
        const end = new Date(activeCycle.end_date).getTime();
        return txDate >= start && txDate <= end;
    });

    return (
        <div className="container animate-fade-in pb-16 pt-6">
            <div className="mb-10">
                <h1 className="text-3xl font-bold tracking-tight inline-block relative pb-2 mb-2">
                    Category Budgets
                    <div className="absolute bottom-0 left-0 w-1/3 h-1 bg-gradient-to-r from-accent to-transparent rounded-full"></div>
                </h1>
                <p className="text-secondary text-base">Set limits and track category spending.</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin h-8 w-8 border-4 border-accent-color border-t-transparent rounded-full" style={{ borderColor: 'var(--accent-color)', borderTopColor: 'transparent' }}></div>
                </div>
            ) : (
                <div className="max-w-3xl">
                    <BudgetLimits
                        budgetLimits={budgetLimits}
                        transactions={currentCycleTransactions}
                        onAddLimit={handleAddLimit}
                        onDeleteLimit={handleDeleteLimit}
                    />
                </div>
            )
            }
        </div >
    );
};
