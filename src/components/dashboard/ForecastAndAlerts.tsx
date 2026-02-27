import React from 'react';
import { Card } from '../ui/Card';
import { AlertCircle, TrendingDown, AlertTriangle } from 'lucide-react';
import type { Transaction, BudgetLimit } from '../../types';

interface ForecastAndAlertsProps {
    transactions: Transaction[];
    budgetLimits: BudgetLimit[];
    totalMonthlyDeposit: number;
}

export const ForecastAndAlerts: React.FC<ForecastAndAlertsProps> = ({
    transactions,
    budgetLimits,
    totalMonthlyDeposit
}) => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const currentDay = new Date().getDate();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const monthlyExpenses = transactions.filter(t => {
        const d = new Date(t.created_at);
        return t.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const totalMonthlySpent = monthlyExpenses.reduce((acc, curr) => acc + curr.amount, 0);

    // Forecast Calculation
    const dailyAverageSpent = currentDay > 0 ? totalMonthlySpent / currentDay : 0;
    const projectedEndOfMonth = dailyAverageSpent * daysInMonth;
    const projectedRemaining = totalMonthlyDeposit - projectedEndOfMonth;

    const isOverspending = projectedEndOfMonth > totalMonthlyDeposit && totalMonthlyDeposit > 0;
    const isLowBalance = totalMonthlyDeposit > 0 && (totalMonthlyDeposit - totalMonthlySpent) < (0.1 * totalMonthlyDeposit);

    // Category usage calculation
    const budgetAlerts: { category: string, usage: number, limit: number, percentage: number }[] = [];

    budgetLimits.forEach(limit => {
        const spentInCategory = monthlyExpenses
            .filter(t => t.category === limit.category)
            .reduce((acc, curr) => acc + curr.amount, 0);

        const percentage = limit.limit_amount > 0 ? (spentInCategory / limit.limit_amount) * 100 : 0;

        if (percentage >= 80) {
            budgetAlerts.push({
                category: limit.category,
                usage: spentInCategory,
                limit: limit.limit_amount,
                percentage
            });
        }
    });

    if (!isOverspending && !isLowBalance && budgetAlerts.length === 0 && totalMonthlyDeposit === 0) {
        return null; // Return null if there's no data to forecast heavily or no alerts yet
    }

    return (
        <div className="flex flex-col gap-6 mb-10">
            {/* Smart Alerts */}
            {(isOverspending || isLowBalance || budgetAlerts.length > 0) && (
                <div className="flex flex-col gap-3">
                    {isOverspending && (
                        <div className="flex items-start gap-4 p-4 rounded-xl border transition-all hover:bg-[rgba(255,30,30,0.08)] bg-[rgba(255,30,30,0.05)] border-[rgba(255,30,30,0.3)] shadow-[0_0_15px_rgba(255,30,30,0.1)]">
                            <div className="p-2 rounded-full mt-1" style={{ backgroundColor: 'rgba(255, 30, 30, 0.1)', color: 'var(--danger-color)' }}>
                                <TrendingDown size={22} />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-lg mb-1" style={{ color: 'var(--danger-color)' }}>Overspending Projected</h4>
                                <p className="text-secondary leading-relaxed">
                                    Based on your daily average <span className="text-text-primary font-medium">(₹{dailyAverageSpent.toFixed(0)})</span>,
                                    you are projected to exceed your monthly deposits by <strong className="text-danger text-glow" style={{ color: 'var(--danger-color)' }}>₹{(projectedEndOfMonth - totalMonthlyDeposit).toFixed(0)}</strong>.
                                </p>
                            </div>
                        </div>
                    )}

                    {isLowBalance && !isOverspending && (
                        <div className="flex items-start gap-4 p-4 rounded-xl border transition-all hover:bg-[rgba(245,158,11,0.08)] bg-[rgba(245,158,11,0.05)] border-[rgba(245,158,11,0.3)]">
                            <div className="p-2 rounded-full mt-1" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning-color)' }}>
                                <AlertTriangle size={22} />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-lg mb-1" style={{ color: 'var(--warning-color)' }}>Low Balance</h4>
                                <p className="text-secondary leading-relaxed">
                                    You have less than <span className="text-text-primary font-medium">10%</span> of your monthly deposit remaining.
                                </p>
                            </div>
                        </div>
                    )}

                    {budgetAlerts.map(alert => {
                        const isDanger = alert.percentage >= 100;
                        return (
                            <div key={alert.category} className={`flex items-start gap-4 p-4 rounded-xl border transition-all`} style={{ backgroundColor: isDanger ? 'rgba(255, 30, 30, 0.05)' : 'rgba(245, 158, 11, 0.05)', borderColor: isDanger ? 'rgba(255, 30, 30, 0.3)' : 'rgba(245, 158, 11, 0.3)' }}>
                                <div className="p-2 rounded-full mt-1" style={{ backgroundColor: isDanger ? 'rgba(255, 30, 30, 0.1)' : 'rgba(245, 158, 11, 0.1)', color: isDanger ? 'var(--danger-color)' : 'var(--warning-color)' }}>
                                    <AlertCircle size={22} />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-lg mb-1" style={{ color: isDanger ? 'var(--danger-color)' : 'var(--warning-color)' }}>{alert.category} Limit {isDanger ? 'Exceeded' : 'Warning'}</h4>
                                    <p className="text-secondary leading-relaxed">
                                        You've used <span className="text-text-primary font-medium">{alert.percentage.toFixed(0)}%</span> (₹{alert.usage.toFixed(0)}) of your ₹{alert.limit} budget.
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Month-End Forecast Card */}
            {totalMonthlyDeposit > 0 && dailyAverageSpent > 0 && (
                <Card className="bg-bg-card border-border-color">
                    <h3 className="section-title text-md !mb-4">
                        <TrendingDown size={18} className="text-accent" style={{ color: 'var(--accent-color)' }} />
                        Forecast & Insights
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-border-color" style={{ borderColor: 'var(--border-color)' }}>
                        <div className="pt-4 sm:pt-0 sm:px-4 first:pt-0 first:px-0">
                            <p className="text-xs text-secondary uppercase tracking-wider font-semibold mb-2">Avg Daily Spend</p>
                            <p className="text-2xl font-bold text-text-primary">₹{dailyAverageSpent.toFixed(2)}</p>
                        </div>
                        <div className="pt-4 sm:pt-0 sm:px-4">
                            <p className="text-xs text-secondary uppercase tracking-wider font-semibold mb-2">Projected Spend</p>
                            <p className="text-2xl font-bold text-text-primary">₹{projectedEndOfMonth.toFixed(2)}</p>
                        </div>
                        <div className="pt-4 sm:pt-0 sm:px-4">
                            <p className="text-xs text-secondary uppercase tracking-wider font-semibold mb-2">Projected Remaining</p>
                            <p className={`text-2xl font-bold ${projectedRemaining < 0 ? 'text-danger text-glow' : 'text-success'}`} style={{ color: projectedRemaining < 0 ? 'var(--danger-color)' : 'var(--success-color)' }}>
                                ₹{Math.max(0, projectedRemaining).toFixed(2)}
                            </p>
                        </div>
                    </div>
                </Card>
            )}
        </div>
    );
};
