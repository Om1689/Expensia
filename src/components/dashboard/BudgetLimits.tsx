import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Target, Trash2 } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../../types';
import type { BudgetLimit, Transaction } from '../../types';

interface BudgetLimitsProps {
    budgetLimits: BudgetLimit[];
    transactions: Transaction[];
    onAddLimit: (category: string, limit: number) => Promise<boolean>;
    onDeleteLimit: (id: string) => Promise<void>;
}

export const BudgetLimits: React.FC<BudgetLimitsProps> = ({
    budgetLimits,
    transactions,
    onAddLimit,
    onDeleteLimit
}) => {
    const [category, setCategory] = useState<string>('Food');
    const [limit, setLimit] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!limit || isNaN(Number(limit))) return;

        setIsSubmitting(true);
        const success = await onAddLimit(category, parseFloat(limit));
        setIsSubmitting(false);

        if (success) {
            setLimit('');
        }
    };

    const getCategoryUsage = (cat: string) => {
        return transactions
            .filter(t => t.type === 'expense' && t.category === cat)
            .filter(t => {
                const d = new Date(t.created_at);
                return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            })
            .reduce((acc, curr) => acc + curr.amount, 0);
    };

    return (
        <Card className="h-full bg-bg-card border-border-color">
            <h2 className="section-title text-md !mb-4">
                <Target size={20} className="text-accent" style={{ color: 'var(--accent-color)' }} />
                Category Budget Limits
            </h2>

            <form onSubmit={handleSubmit} className="flex gap-2 items-end mb-6">
                <div className="flex-1">
                    <label className="custom-input-label">Category</label>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="custom-input mt-1"
                    >
                        {EXPENSE_CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
                <div className="flex-1">
                    <Input
                        label="Monthly Limit (₹)"
                        type="number"
                        min="1"
                        value={limit}
                        onChange={(e) => setLimit(e.target.value)}
                        placeholder="e.g. 5000"
                        required
                        className="mt-1"
                    />
                </div>
                <Button type="submit" isLoading={isSubmitting} className="mb-0.5">
                    Set
                </Button>
            </form>

            <div className="flex flex-col gap-5">
                {budgetLimits.length === 0 ? (
                    <p className="text-sm text-secondary text-center py-4">No budget limits set yet.</p>
                ) : (
                    budgetLimits.map((bLimit) => {
                        const usage = getCategoryUsage(bLimit.category);
                        const percentage = Math.min((usage / bLimit.limit_amount) * 100, 100);

                        let barColor = 'var(--accent-color)';
                        let glowColor = 'var(--glow-red)';

                        if (percentage >= 100) {
                            barColor = 'var(--danger-color)';
                            glowColor = '0 0 15px rgba(255,30,30,0.4)';
                        }
                        else if (percentage >= 80) {
                            barColor = 'var(--warning-color)';
                            glowColor = '0 0 15px rgba(245,158,11,0.4)';
                        }

                        return (
                            <div key={bLimit.id} className="flex flex-col gap-2">
                                <div className="flex justify-between items-center">
                                    <span className="font-medium text-text-primary text-sm">{bLimit.category}</span>
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs text-secondary">
                                            ₹{usage.toFixed(0)} / ₹{bLimit.limit_amount}
                                        </span>
                                        <button
                                            onClick={() => onDeleteLimit(bLimit.id)}
                                            className="text-secondary hover:text-danger transition-colors p-1"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                                {/* Progress Bar Container */}
                                <div className="w-full h-2 rounded-full overflow-hidden bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)]" style={{ backgroundColor: 'var(--border-color)' }}>
                                    <div
                                        className="h-full rounded-full transition-all duration-700 ease-out"
                                        style={{ width: `${percentage}%`, backgroundColor: barColor, boxShadow: glowColor }}
                                    />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </Card>
    );
};
