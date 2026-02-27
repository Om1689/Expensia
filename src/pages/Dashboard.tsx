import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Transaction, BudgetLimit } from '../types';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { TransactionForm } from '../components/dashboard/TransactionForm';
import { ForecastAndAlerts } from '../components/dashboard/ForecastAndAlerts';
import { CycleManager } from '../components/dashboard/CycleManager';
import type { BillingCycle } from '../types';

export const Dashboard: React.FC = () => {
    const { user } = useAuth();

    // States
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [budgetLimits, setBudgetLimits] = useState<BudgetLimit[]>([]);
    const [activeCycle, setActiveCycle] = useState<BillingCycle | null>(null);
    const [loading, setLoading] = useState(true);
    const [cycleLoading, setCycleLoading] = useState(false);

    useEffect(() => {
        if (user) {
            fetchDashboardData();
        }
    }, [user]);

    const fetchDashboardData = async () => {
        setLoading(true);

        // Fetch Transactions
        const { data: txData } = await supabase
            .from('transactions')
            .select('*')
            .order('created_at', { ascending: false });

        // Fetch Limits (used for alerts)
        const { data: limitsData } = await supabase
            .from('budget_limits')
            .select('*')
            .order('created_at', { ascending: false });

        // Fetch Active Cycle
        const { data: cyclesData } = await supabase
            .from('billing_cycles')
            .select('*')
            .eq('is_active', true)
            .limit(1)
            .single();

        setTransactions(txData || []);
        setBudgetLimits(limitsData || []);
        setActiveCycle(cyclesData || null);

        setLoading(false);
    };

    // --- Handlers ---

    const handleAddTransaction = async (title: string, amount: number, type: 'deposit' | 'expense', category: string) => {
        const { error } = await supabase.from('transactions').insert([
            { user_id: user?.id, title, amount, type, category }
        ]);
        if (!error) {
            fetchDashboardData();
            return true;
        }
        alert(error.message);
        return false;
    };

    const handleEndCycle = async () => {
        if (!activeCycle) return;
        if (!confirm('Are you sure you want to end the current cycle? All current transactions will be archived.')) return;

        setCycleLoading(true);

        const currentActiveTransactions = transactions.filter(t => !t.is_archived);

        const depositSum = currentActiveTransactions
            .filter(t => t.type === 'deposit')
            .reduce((acc, curr) => acc + Number(curr.amount), 0);

        const expenseSum = currentActiveTransactions
            .filter(t => t.type === 'expense')
            .reduce((acc, curr) => acc + Number(curr.amount), 0);

        const savingsTransfer = depositSum - expenseSum;

        // 1. Log to `cycles` archive table
        const archiveCycleId = activeCycle.id;
        const { error: cycleError } = await supabase.from('cycles').insert([{
            id: archiveCycleId,
            user_id: user?.id,
            start_date: activeCycle.start_date,
            end_date: activeCycle.end_date,
            total_deposit: depositSum,
            total_spent: expenseSum,
            savings_transferred: savingsTransfer > 0 ? savingsTransfer : 0,
            is_active: false
        }]);

        if (cycleError) {
            alert(cycleError.message);
            setCycleLoading(false);
            return;
        }

        // 2. Mark current transactions as archived
        const txIds = currentActiveTransactions.map(t => t.id);
        if (txIds.length > 0) {
            await supabase
                .from('transactions')
                .update({ is_archived: true, cycle_id: archiveCycleId })
                .in('id', txIds);
        }

        // 3. Mark current billing cycle as inactive
        await supabase
            .from('billing_cycles')
            .update({ is_active: false })
            .eq('id', activeCycle.id);

        fetchDashboardData();
        setCycleLoading(false);
    };

    const handleStartCycle = async () => {
        setCycleLoading(true);
        const now = new Date();
        const endDate = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));

        // Mark old active cycles as inactive
        await supabase
            .from('billing_cycles')
            .update({ is_active: false })
            .eq('is_active', true);

        // Insert new cycle
        const { error } = await supabase.from('billing_cycles').insert([{
            user_id: user?.id,
            start_date: now.toISOString(),
            end_date: endDate.toISOString(),
            is_active: true
        }]);

        if (!error) {
            fetchDashboardData();
        } else {
            alert(error.message);
        }
        setCycleLoading(false);
    };

    // --- Calculations ---

    const currentCycleTransactions = transactions.filter(t => {
        if (!activeCycle || t.is_archived) return false;
        const txDate = new Date(t.created_at).getTime();
        const start = new Date(activeCycle.start_date).getTime();
        const end = new Date(activeCycle.end_date).getTime();
        return txDate >= start && txDate <= end;
    });

    const totalCycleDeposit = currentCycleTransactions
        .filter(t => t.type === 'deposit')
        .reduce((acc, curr) => acc + Number(curr.amount), 0);

    const totalAmountSpent = currentCycleTransactions
        .filter(t => t.type === 'expense')
        .reduce((acc, curr) => acc + Number(curr.amount), 0);

    const allTimeDeposits = transactions
        .filter(t => t.type === 'deposit')
        .reduce((acc, curr) => acc + Number(curr.amount), 0);

    const totalSavings = allTimeDeposits - transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + Number(curr.amount), 0);
    const remainingBalance = totalSavings;

    if (loading) {
        return (
            <div className="container flex items-center justify-center min-h-[50vh]">
                <div className="animate-spin h-8 w-8 border-4 border-accent-color border-t-transparent rounded-full" style={{ borderColor: 'var(--accent-color)', borderTopColor: 'transparent' }}></div>
            </div>
        );
    }

    return (
        <div className="container animate-fade-in pb-16 pt-6">
            <div className="mb-10">
                <h1 className="text-3xl font-bold tracking-tight inline-block relative pb-2 mb-2 text-text-primary">
                    Dashboard Overview
                    <div className="absolute bottom-0 left-0 w-1/3 h-1 bg-gradient-to-r from-accent to-transparent rounded-full"></div>
                </h1>
                <p className="text-secondary text-base">Your financial summary at a glance.</p>
            </div>

            <CycleManager
                activeCycle={activeCycle}
                onStartCycle={handleStartCycle}
                onEndCycle={handleEndCycle}
                isLoading={cycleLoading}
            />

            {activeCycle && (
                <>
                    <ForecastAndAlerts
                        transactions={currentCycleTransactions}
                        budgetLimits={budgetLimits}
                        totalMonthlyDeposit={totalCycleDeposit}
                    />

                    <SummaryCards
                        totalMonthlyDeposit={totalCycleDeposit}
                        totalAmountSpent={totalAmountSpent}
                        remainingBalance={remainingBalance}
                        totalSavings={totalSavings}
                    />
                </>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Quick Actions */}
                <div className="lg:col-span-1 flex flex-col gap-8">
                    <TransactionForm onAddTransaction={handleAddTransaction} />
                </div>
            </div>
        </div>
    );
};
