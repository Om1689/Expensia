export type Transaction = {
    id: string;
    title: string;
    amount: number;
    type: 'deposit' | 'expense';
    category: string;
    created_at: string;
    is_archived?: boolean;
    cycle_id?: string;
};

export type SavingsGoal = {
    id: string;
    name: string;
    target_amount: number;
    current_amount: number;
    created_at: string;
};

export type BudgetLimit = {
    id: string;
    category: string;
    limit_amount: number;
    created_at: string;
};

export type BillingCycle = {
    id: string;
    user_id: string;
    start_date: string;
    end_date: string;
    is_active: boolean;
    created_at: string;
};

export type Cycle = {
    id: string;
    user_id: string;
    start_date: string;
    end_date: string;
    total_deposit: number;
    total_spent: number;
    savings_transferred: number;
    is_active: boolean;
    created_at: string;
};

export type RecurringExpense = {
    id: string;
    user_id: string;
    name: string;
    amount: number;
    deduct_from: 'balance' | 'savings';
    frequency_days: number;
    created_at: string;
};

export const EXPENSE_CATEGORIES = [
    'Food',
    'Transport',
    'Utilities',
    'Entertainment',
    'Shopping',
    'Health',
    'General'
] as const;
