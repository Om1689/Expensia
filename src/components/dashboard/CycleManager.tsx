import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Clock, CheckCircle2 } from 'lucide-react';
import type { BillingCycle } from '../../types';

interface CycleManagerProps {
    activeCycle: BillingCycle | null;
    onStartCycle: () => Promise<void>;
    onEndCycle: () => Promise<void>;
    isLoading?: boolean;
}

export const CycleManager: React.FC<CycleManagerProps> = ({ activeCycle, onStartCycle, onEndCycle, isLoading }) => {

    // Calculate days remaining if there is an active cycle
    const getDaysRemaining = () => {
        if (!activeCycle) return 0;
        const end = new Date(activeCycle.end_date).getTime();
        const now = new Date().getTime();
        const diff = end - now;
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        return days > 0 ? days : 0;
    };

    const daysRemaining = getDaysRemaining();
    const cycleProgress = activeCycle ? Math.min(((30 - daysRemaining) / 30) * 100, 100) : 0;

    return (
        <Card className="bg-bg-card border-border-color mb-6 relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="p-3 rounded-full bg-[rgba(255,46,46,0.1)] text-accent border border-[rgba(255,46,46,0.2)]">
                        <Clock size={24} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            Expense Cycle
                            {activeCycle && <span className="text-[10px] bg-[rgba(16,185,129,0.2)] text-success px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1"><CheckCircle2 size={10} /> Active</span>}
                        </h2>
                        {activeCycle ? (
                            <p className="text-sm text-text-secondary mt-1">
                                Ends {new Date(activeCycle.end_date).toLocaleDateString()}
                            </p>
                        ) : (
                            <p className="text-sm text-text-secondary mt-1">
                                Start a new 30-day cycle to track expenses.
                            </p>
                        )}
                    </div>
                </div>

                <div className="w-full md:w-auto flex flex-col md:flex-row items-center gap-6">
                    {activeCycle ? (
                        <div className="w-full md:w-48">
                            <div className="flex justify-between text-xs mb-1.5 font-medium">
                                <span className={daysRemaining <= 5 ? 'text-danger text-glow' : 'text-text-primary'}>
                                    {daysRemaining} Days Left
                                </span>
                                <span className="text-text-secondary text-right">{30 - daysRemaining} / 30</span>
                            </div>
                            <div className="w-full h-2 rounded-full overflow-hidden bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] text-right">
                                <div
                                    className="h-full rounded-full transition-all duration-700 ease-out float-right"
                                    style={{
                                        width: `${cycleProgress}%`,
                                        backgroundColor: daysRemaining <= 5 ? 'var(--danger-color)' : 'var(--accent-color)',
                                        boxShadow: daysRemaining <= 5 ? 'var(--glow-red-strong)' : 'var(--glow-red)'
                                    }}
                                />
                            </div>
                            <div className="flex justify-between mt-4">
                                <Button
                                    onClick={onEndCycle}
                                    isLoading={isLoading}
                                    variant="outline"
                                    className="text-xs py-1 border-danger text-danger hover:bg-[rgba(239,68,68,0.1)] w-full w-auto"
                                >
                                    End Current Cycle
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full md:w-auto">
                            <Button
                                onClick={onStartCycle}
                                isLoading={isLoading}
                                className="w-full md:w-auto whitespace-nowrap"
                            >
                                Start New 30-Day Cycle
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </Card>
    );
};
