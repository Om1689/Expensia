import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { SavingsGoal } from '../types';
import { SavingsGoals } from '../components/dashboard/SavingsGoals';

export const GoalsPage: React.FC = () => {
    const { user } = useAuth();
    const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchGoalsData();
        }
    }, [user]);

    const fetchGoalsData = async () => {
        setLoading(true);

        const { data: goalsData } = await supabase
            .from('savings_goals')
            .select('*')
            .order('created_at', { ascending: false });

        setSavingsGoals(goalsData || []);
        setLoading(false);
    };

    const handleAddGoal = async (name: string, target_amount: number) => {
        const { error } = await supabase.from('savings_goals').insert([
            { user_id: user?.id, name, target_amount, current_amount: 0 }
        ]);
        if (!error) {
            fetchGoalsData();
            return true;
        }
        alert(error.message);
        return false;
    };

    const handleContributeGoal = async (id: string, currentAmount: number, addition: number) => {
        const { error } = await supabase
            .from('savings_goals')
            .update({ current_amount: currentAmount + addition })
            .eq('id', id);

        if (!error) {
            fetchGoalsData();
        } else {
            alert(error.message);
        }
    };

    const handleDeleteGoal = async (id: string) => {
        if (confirm('Are you sure you want to delete this goal?')) {
            await supabase.from('savings_goals').delete().eq('id', id);
            fetchGoalsData();
        }
    };

    return (
        <div className="container animate-fade-in pb-16 pt-6">
            <div className="mb-10">
                <h1 className="text-3xl font-bold tracking-tight inline-block relative pb-2 mb-2">
                    Savings Goals
                    <div className="absolute bottom-0 left-0 w-1/3 h-1 bg-gradient-to-r from-accent to-transparent rounded-full"></div>
                </h1>
                <p className="text-secondary text-base">Manage your custom saving targets.</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin h-8 w-8 border-4 border-accent-color border-t-transparent rounded-full" style={{ borderColor: 'var(--accent-color)', borderTopColor: 'transparent' }}></div>
                </div>
            ) : (
                <div className="max-w-3xl">
                    <SavingsGoals
                        goals={savingsGoals}
                        onAddGoal={handleAddGoal}
                        onContribute={handleContributeGoal}
                        onDeleteGoal={handleDeleteGoal}
                    />
                </div>
            )}
        </div>
    );
};
