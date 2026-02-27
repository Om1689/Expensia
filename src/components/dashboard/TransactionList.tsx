import React from 'react';
import { Card } from '../ui/Card';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import type { Transaction } from '../../types';

interface TransactionListProps {
    transactions: Transaction[];
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions }) => {
    return (
        <Card className="h-full">
            <h2 className="text-lg font-semibold mb-6">Recent Transactions</h2>

            {transactions.length === 0 ? (
                <div className="py-12 text-center text-secondary border-2 border-dashed border-border-color rounded-lg">
                    <p>No transactions yet.</p>
                    <p className="text-sm mt-1">Add your first income or expense to get started.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {transactions.map((t) => (
                        <div key={t.id} className="flex items-center justify-between p-4 rounded-lg bg-bg-card border border-border-color hover:border-text-secondary transition-colors" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                            <div className="flex items-center gap-4">
                                <div className={`p-2 rounded-full ${t.type === 'deposit' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`} style={{ backgroundColor: t.type === 'deposit' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: t.type === 'deposit' ? 'var(--success-color)' : 'var(--danger-color)' }}>
                                    {t.type === 'deposit' ? <ArrowUpCircle size={24} /> : <ArrowDownCircle size={24} />}
                                </div>
                                <div>
                                    <p className="font-medium text-text-primary">{t.title}</p>
                                    <p className="text-xs text-secondary flex items-center gap-2">
                                        <span>{new Date(t.created_at).toLocaleDateString()}</span>
                                        {t.type === 'expense' && (
                                            <>
                                                <span>•</span>
                                                <span className="px-2 py-0.5 rounded-full bg-border-color text-[10px]" style={{ backgroundColor: 'var(--border-color)' }}>{t.category}</span>
                                            </>
                                        )}
                                    </p>
                                </div>
                            </div>
                            <div className={`font-semibold ${t.type === 'deposit' ? 'text-success' : 'text-danger'}`}>
                                {t.type === 'deposit' ? '+' : '-'}₹{Number(t.amount).toFixed(2)}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
};
