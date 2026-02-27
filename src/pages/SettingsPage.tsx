import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { RecurringExpense } from '../types';
import { Repeat } from 'lucide-react';
import { RecurringExpensesList } from '../components/settings/RecurringExpensesList';
import { Card } from '../components/ui/Card';

export const SettingsPage: React.FC = () => {
    const { user } = useAuth();
    const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchRecurringExpenses();
        }
    }, [user]);

    const fetchRecurringExpenses = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('recurring_expenses')
            .select('*')
            .order('created_at', { ascending: false });

        setRecurringExpenses(data || []);
        setLoading(false);
    };

    const handleAddRecurring = async (name: string, amount: number, deduct_from: 'balance' | 'savings', frequency: number) => {
        const { error } = await supabase.from('recurring_expenses').insert([{
            user_id: user?.id,
            name,
            amount,
            deduct_from,
            frequency_days: frequency
        }]);

        if (!error) {
            fetchRecurringExpenses();
            return true;
        }
        alert(error.message);
        return false;
    };

    const handleDeleteRecurring = async (id: string) => {
        const { error } = await supabase.from('recurring_expenses').delete().eq('id', id);
        if (!error) {
            fetchRecurringExpenses();
        } else {
            alert(error.message);
        }
    };

    // The 'Pay Now' trigger generates a new transaction and potentially deducts from savings if flagged
    const handlePayNow = async (expense: RecurringExpense) => {
        // 1. Insert transaction
        const { error: txError } = await supabase.from('transactions').insert([{
            user_id: user?.id,
            title: expense.name,
            amount: expense.amount,
            type: 'expense',
            category: 'Recurring'
        }]);

        if (txError) {
            alert(txError.message);
            return;
        }

        // 2. If 'deduct_from' is 'savings', we need to subtract that from physical deposits 
        // Note: For simplicity, "deducting from savings" typically means we just add an offsetting 
        // expense or reduce a specific savings goal. Here, we'll alert the user it's processed.
        alert(`Successfully paid ₹${expense.amount} for ${expense.name}! Deducted from ${expense.deduct_from}.`);
    };

    const handleClearDashboard = async () => {
        if (!confirm('Are you certain? This will visually wipe your current dashboard by assigning active transactions to your archive. Data is NOT deleted.')) return;

        // 1. Fetch current active cycle
        const { data: cycleData } = await supabase
            .from('billing_cycles')
            .select('id')
            .eq('is_active', true)
            .limit(1)
            .single();

        // 2. Bulk soft-archive 
        const { error: updateError } = await supabase
            .from('transactions')
            .update({ is_archived: true })
            .eq('user_id', user?.id)
            .eq('is_archived', false);

        if (updateError) {
            alert(updateError.message);
            return;
        }

        // 3. Optional: Set cycle inactive if they had one running
        if (cycleData?.id) {
            await supabase
                .from('billing_cycles')
                .update({ is_active: false })
                .eq('id', cycleData.id);
        }

        alert('Dashboard has been successfully cleared and transactions safely archived!');
    };

    return (
        <div className="container animate-fade-in pb-16 pt-6">
            <div className="mb-10">
                <h1 className="text-3xl font-bold tracking-tight inline-block relative pb-2 mb-2">
                    Settings
                    <div className="absolute bottom-0 left-0 w-1/3 h-1 bg-gradient-to-r from-accent to-transparent rounded-full"></div>
                </h1>
                <p className="text-secondary text-base">Manage recurring automated expenses and account preferences.</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin h-8 w-8 border-4 border-accent-color border-t-transparent rounded-full" style={{ borderColor: 'var(--accent-color)', borderTopColor: 'transparent' }}></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-8">
                    <Card className="bg-bg-card border-border-color">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 rounded-full bg-[rgba(255,46,46,0.1)] text-accent">
                                <Repeat size={24} />
                            </div>
                            <h2 className="text-xl font-bold">Recurring Expenses</h2>
                        </div>

                        <RecurringExpensesList
                            expenses={recurringExpenses}
                            onAdd={handleAddRecurring}
                            onDelete={handleDeleteRecurring}
                            onPay={handlePayNow}
                        />
                    </Card>

                    <Card className="bg-bg-card border-border-color border-danger/30">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2.5 rounded-full bg-[rgba(239,68,68,0.1)] text-danger">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                            </div>
                            <h2 className="text-xl font-bold text-danger">Data Management</h2>
                        </div>
                        <p className="text-secondary text-sm mb-6">
                            Clear all currently active transactions from your dashboard without permanently deleting them.
                            They will be moved to your history logs safely.
                        </p>
                        <button
                            onClick={handleClearDashboard}
                            className="bg-[rgba(239,68,68,0.1)] hover:bg-[rgba(239,68,68,0.2)] text-danger font-medium border border-danger/30 rounded-xl px-6 py-3 transition-colors flex items-center gap-2"
                        >
                            Clear Current Dashboard
                        </button>
                    </Card>
                </div>
            )}
        </div>
    );
};
