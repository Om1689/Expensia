import React, { useState } from 'react';
import type { RecurringExpense } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Trash2, Zap } from 'lucide-react';

interface RecurringExpensesListProps {
    expenses: RecurringExpense[];
    onAdd: (name: string, amount: number, deduct_from: 'balance' | 'savings', frequency: number) => Promise<boolean>;
    onDelete: (id: string) => Promise<void>;
    onPay: (expense: RecurringExpense) => Promise<void>;
}

export const RecurringExpensesList: React.FC<RecurringExpensesListProps> = ({
    expenses, onAdd, onDelete, onPay
}) => {
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [deductFrom, setDeductFrom] = useState<'balance' | 'savings'>('balance');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || isNaN(Number(amount))) return;

        setIsSubmitting(true);
        const success = await onAdd(name, parseFloat(amount), deductFrom, 30);
        setIsSubmitting(false);

        if (success) {
            setName('');
            setAmount('');
            setDeductFrom('balance');
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 p-4 rounded-xl border border-border-color bg-bg-card-hover/50">
                <div className="flex-1">
                    <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Expense Name (e.g. PG Rent)"
                        required
                    />
                </div>
                <div className="w-full md:w-32">
                    <Input
                        type="number"
                        min="1"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Amount (₹)"
                        required
                    />
                </div>
                <div className="w-full md:w-40">
                    <select
                        value={deductFrom}
                        onChange={(e) => setDeductFrom(e.target.value as 'balance' | 'savings')}
                        className="custom-input h-[42px] text-sm"
                    >
                        <option value="balance">From Balance</option>
                        <option value="savings">From Savings</option>
                    </select>
                </div>
                <Button type="submit" isLoading={isSubmitting} className="md:w-24 whitespace-nowrap">
                    Add
                </Button>
            </form>

            <div className="space-y-3 mt-4">
                {expenses.length === 0 ? (
                    <p className="text-secondary text-center text-sm py-4">No recurring expenses set up.</p>
                ) : (
                    expenses.map(exp => (
                        <div key={exp.id} className="flex flex-col md:flex-row items-center justify-between p-4 rounded-xl border border-border-color bg-bg-card hover:border-[rgba(255,46,46,0.3)] transition-colors group">
                            <div className="flex flex-col w-full md:w-auto mb-3 md:mb-0">
                                <span className="font-semibold text-text-primary text-base">{exp.name}</span>
                                <span className="text-xs text-text-secondary mt-1">₹{exp.amount} • From {exp.deduct_from.charAt(0).toUpperCase() + exp.deduct_from.slice(1)}</span>
                            </div>

                            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                                <Button
                                    onClick={() => onPay(exp)}
                                    className="bg-accent/10 text-accent hover:bg-accent hover:text-white border-transparent text-xs py-1.5 px-3 flex items-center gap-1.5"
                                >
                                    <Zap size={14} /> Pay Now
                                </Button>
                                <button
                                    onClick={() => onDelete(exp.id)}
                                    className="p-2 text-text-secondary hover:text-danger rounded-lg transition-colors bg-bg-card-hover"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
