import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Plus } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../../types';

interface TransactionFormProps {
    onAddTransaction: (title: string, amount: number, type: 'deposit' | 'expense', category: string) => Promise<boolean>;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction }) => {
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<'deposit' | 'expense'>('expense');
    const [category, setCategory] = useState<string>('General');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !amount) return;

        setIsSubmitting(true);
        const success = await onAddTransaction(title, parseFloat(amount), type, category);
        setIsSubmitting(false);

        if (success) {
            setTitle('');
            setAmount('');
            setCategory('General');
        }
    };

    return (
        <Card>
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                <Plus size={20} className="text-accent" style={{ color: 'var(--accent-color)' }} />
                Add Transaction
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input
                    label="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Groceries"
                    required
                />

                <Input
                    label="Amount (₹)"
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    required
                />

                <div className="flex-col">
                    <label className="custom-input-label">Type</label>
                    <div className="grid grid-cols-2 gap-2 mt-1 mb-2">
                        <button
                            type="button"
                            onClick={() => setType('expense')}
                            className={`p-2 rounded-md border text-sm font-medium transition-all ${type === 'expense'
                                    ? 'bg-danger/10 border-danger text-danger'
                                    : 'border-border-color text-text-secondary hover:border-text-secondary'
                                }`}
                            style={type === 'expense' ? { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'var(--danger-color)', color: 'var(--danger-color)' } : { borderColor: 'var(--border-color)' }}
                        >
                            Expense
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('deposit')}
                            className={`p-2 rounded-md border text-sm font-medium transition-all ${type === 'deposit'
                                    ? 'bg-success/10 border-success text-success'
                                    : 'border-border-color text-text-secondary hover:border-text-secondary'
                                }`}
                            style={type === 'deposit' ? { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'var(--success-color)', color: 'var(--success-color)' } : { borderColor: 'var(--border-color)' }}
                        >
                            Deposit
                        </button>
                    </div>
                </div>

                {type === 'expense' && (
                    <div className="flex-col">
                        <label className="custom-input-label">Category</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="custom-input w-full mt-1"
                        >
                            {EXPENSE_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                )}

                <Button type="submit" isLoading={isSubmitting} className="mt-4">
                    Save Transaction
                </Button>
            </form>
        </Card>
    );
};
