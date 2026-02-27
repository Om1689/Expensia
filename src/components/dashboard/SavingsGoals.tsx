import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Flag, Plus, Trash2 } from 'lucide-react';
import type { SavingsGoal } from '../../types';

interface SavingsGoalsProps {
    goals: SavingsGoal[];
    onAddGoal: (name: string, targetAmount: number) => Promise<boolean>;
    onContribute: (id: string, currentAmount: number, addition: number) => Promise<void>;
    onDeleteGoal: (id: string) => Promise<void>;
}

export const SavingsGoals: React.FC<SavingsGoalsProps> = ({
    goals,
    onAddGoal,
    onContribute,
    onDeleteGoal
}) => {
    const [name, setName] = useState('');
    const [target, setTarget] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeContributeId, setActiveContributeId] = useState<string | null>(null);
    const [contribution, setContribution] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || isNaN(Number(target))) return;

        setIsSubmitting(true);
        const success = await onAddGoal(name, parseFloat(target));
        setIsSubmitting(false);

        if (success) {
            setName('');
            setTarget('');
        }
    };

    const handleContribute = async (goal: SavingsGoal) => {
        if (!contribution || isNaN(Number(contribution))) return;

        await onContribute(goal.id, goal.current_amount, parseFloat(contribution));
        setActiveContributeId(null);
        setContribution('');
    };

    return (
        <Card className="h-full bg-bg-card border-border-color">
            <h2 className="section-title text-md !mb-4">
                <Flag size={20} className="text-accent" style={{ color: 'var(--accent-color)' }} />
                Savings Goals
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 mb-6 p-4 rounded-lg border border-border-color bg-bg-card-hover" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-card-hover)' }}>
                <h3 className="text-sm font-medium text-text-secondary">Create New Goal</h3>
                <div className="flex gap-2">
                    <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Goal name"
                        required
                        className="flex-1"
                    />
                    <Input
                        type="number"
                        min="1"
                        value={target}
                        onChange={(e) => setTarget(e.target.value)}
                        placeholder="Target (₹)"
                        required
                        className="w-32"
                    />
                </div>
                <Button type="submit" isLoading={isSubmitting} variant="outline" className="w-full text-sm py-1.5 mt-1">
                    Add Goal
                </Button>
            </form>

            <div className="flex flex-col gap-6">
                {goals.length === 0 ? (
                    <p className="text-sm text-secondary text-center">No active savings goals.</p>
                ) : (
                    goals.map((g) => {
                        const percentage = Math.min((g.current_amount / g.target_amount) * 100, 100);
                        const isCompleted = percentage >= 100;

                        return (
                            <div key={g.id} className="flex flex-col gap-2 relative">
                                <div className="flex justify-between items-center mb-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-text-primary text-sm">{g.name}</span>
                                        {isCompleted && <span className="text-[10px] bg-success/20 text-success px-1.5 rounded-sm" style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', color: 'var(--success-color)' }}>Achieved!</span>}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs font-semibold" style={{ color: isCompleted ? 'var(--success-color)' : 'var(--text-secondary)' }}>
                                            ₹{g.current_amount.toFixed(0)} / ₹{g.target_amount} ({percentage.toFixed(0)}%)
                                        </span>
                                        <button
                                            onClick={() => onDeleteGoal(g.id)}
                                            className="text-secondary hover:text-danger transition-colors p-1"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* Progress Bar Container */}
                                <div className="w-full h-2.5 rounded-full overflow-hidden bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)]" style={{ backgroundColor: 'var(--border-color)' }}>
                                    <div
                                        className="h-full rounded-full transition-all duration-700 ease-out"
                                        style={{ width: `${percentage}%`, backgroundColor: isCompleted ? 'var(--success-color)' : 'var(--accent-color)', boxShadow: isCompleted ? '0 0 10px var(--success-color)' : 'var(--glow-red)' }}
                                    />
                                </div>

                                {activeContributeId === g.id ? (
                                    <div className="flex items-center gap-2 mt-2 animate-fade-in">
                                        <Input
                                            type="number"
                                            min="1"
                                            value={contribution}
                                            onChange={(e) => setContribution(e.target.value)}
                                            placeholder="Amount (₹)"
                                            className="flex-1"
                                            autoFocus
                                        />
                                        <Button onClick={() => handleContribute(g)} className="px-3" style={{ padding: '0.4rem 0.75rem', fontSize: '0.875rem' }}>Add</Button>
                                        <Button onClick={() => { setActiveContributeId(null); setContribution(''); }} variant="ghost" className="px-3" style={{ padding: '0.4rem 0.75rem', fontSize: '0.875rem' }}>Cancel</Button>
                                    </div>
                                ) : (
                                    !isCompleted && (
                                        <button
                                            onClick={() => setActiveContributeId(g.id)}
                                            className="text-xs text-accent self-start mt-1 flex items-center gap-1 hover:underline"
                                            style={{ color: 'var(--accent-color)' }}
                                        >
                                            <Plus size={12} /> Contribute
                                        </button>
                                    )
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </Card>
    );
};
