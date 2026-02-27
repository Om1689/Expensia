import React from 'react';
import { Card } from '../ui/Card';
import { ArrowDownCircle, ArrowUpCircle, DollarSign, PiggyBank } from 'lucide-react';

interface SummaryCardsProps {
    totalMonthlyDeposit: number;
    totalAmountSpent: number;
    remainingBalance: number;
    totalSavings: number;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
    totalMonthlyDeposit,
    totalAmountSpent,
    remainingBalance,
    totalSavings,
}) => {
    return (
        <>
            <h2 className="section-title">
                <DollarSign size={24} className="text-accent" style={{ color: 'var(--accent-color)' }} />
                Financial Overview
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="flex flex-col gap-2 relative overflow-hidden bg-gradient-dark-red">
                    <div className="absolute -right-4 -top-4 opacity-[0.03]">
                        <ArrowUpCircle size={100} />
                    </div>
                    <div className="flex items-center gap-2 text-secondary font-medium tracking-wide text-sm uppercase">
                        <ArrowUpCircle size={18} className="text-success" />
                        Monthly Deposit
                    </div>
                    <div className="text-4xl font-bold mt-1">₹{totalMonthlyDeposit.toFixed(2)}</div>
                </Card>

                <Card className="flex flex-col gap-2 relative overflow-hidden bg-gradient-dark-red hover:shadow-[0_0_20px_rgba(255,30,30,0.15)] transition-all">
                    <div className="absolute -right-4 -top-4 opacity-[0.03]">
                        <ArrowDownCircle size={100} />
                    </div>
                    <div className="flex items-center gap-2 text-secondary font-medium tracking-wide text-sm uppercase">
                        <ArrowDownCircle size={18} className="text-danger" />
                        Total Spent
                    </div>
                    <div className="text-4xl font-bold mt-1">₹{totalAmountSpent.toFixed(2)}</div>
                </Card>

                <Card className="flex flex-col gap-2 relative overflow-hidden bg-gradient-dark-red hover:shadow-[0_0_20px_rgba(255,30,30,0.15)] transition-all">
                    <div className="absolute -right-4 -top-4 opacity-[0.03]">
                        <DollarSign size={100} />
                    </div>
                    <div className="flex items-center gap-2 text-secondary font-medium tracking-wide text-sm uppercase">
                        <DollarSign size={18} className="text-accent" style={{ color: 'var(--accent-color)' }} />
                        Remaining Balance
                    </div>
                    <div className="text-4xl font-bold mt-1 text-glow" style={{ color: 'var(--text-primary)' }}>₹{remainingBalance.toFixed(2)}</div>
                </Card>

                <Card className="flex flex-col gap-2 relative overflow-hidden bg-gradient-dark-red hover:shadow-[0_0_20px_rgba(255,30,30,0.15)] transition-all">
                    <div className="absolute -right-4 -top-4 opacity-[0.03]">
                        <PiggyBank size={100} />
                    </div>
                    <div className="flex items-center gap-2 text-secondary font-medium tracking-wide text-sm uppercase">
                        <PiggyBank size={18} style={{ color: 'var(--text-primary)' }} />
                        Total Savings
                    </div>
                    <div className="text-4xl font-bold mt-1">₹{totalSavings.toFixed(2)}</div>
                </Card>
            </div>
        </>
    );
};
