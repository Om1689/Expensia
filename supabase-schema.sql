-- Create a table for public profiles (optional, but good for tracking basic user info)
create table if not exists profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for profiles
alter table profiles enable row level security;

-- Drop existing policies if they exist before creating new ones
do $$
begin
    drop policy if exists "Public profiles are viewable by everyone." on profiles;
    drop policy if exists "Users can insert their own profile." on profiles;
    drop policy if exists "Users can update own profile." on profiles;
exception
    when undefined_object then null;
end $$;

create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Function to handle new user signups via Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to call the above function
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create table for transactions (deposits and expenses)
create table if not exists transactions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  amount numeric not null,
  type text not null check (type in ('deposit', 'expense')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  category text default 'General'
);

-- Note: If you already have the `transactions` table, just run this alter command:
-- ALTER TABLE transactions ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'General';

-- Enable RLS for transactions
alter table transactions enable row level security;

-- Policies for transactions to ensure users only see their own data
do $$
begin
    drop policy if exists "Users can view their own transactions" on transactions;
    drop policy if exists "Users can insert their own transactions" on transactions;
    drop policy if exists "Users can update their own transactions" on transactions;
    drop policy if exists "Users can delete their own transactions" on transactions;
exception
    when undefined_object then null;
end $$;

create policy "Users can view their own transactions"
  on transactions for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own transactions"
  on transactions for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own transactions"
  on transactions for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own transactions"
  on transactions for delete
  using ( auth.uid() = user_id );


-- NEW FEATURES: SAVINGS GOALS & BUDGET LIMITS --

-- New Table: Savings Goals
create table if not exists savings_goals (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  target_amount numeric not null,
  current_amount numeric default 0 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table savings_goals enable row level security;

do $$
begin
    drop policy if exists "Users can view their own savings goals" on savings_goals;
    drop policy if exists "Users can insert their own savings goals" on savings_goals;
    drop policy if exists "Users can update their own savings goals" on savings_goals;
    drop policy if exists "Users can delete their own savings goals" on savings_goals;
exception
    when undefined_object then null;
end $$;

create policy "Users can view their own savings goals"
  on savings_goals for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own savings goals"
  on savings_goals for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own savings goals"
  on savings_goals for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own savings goals"
  on savings_goals for delete
  using ( auth.uid() = user_id );


-- New Table: Budget Limits
create table if not exists budget_limits (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  category text not null,
  limit_amount numeric not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, category)
);

alter table budget_limits enable row level security;

do $$
begin
    drop policy if exists "Users can view their own budget limits" on budget_limits;
    drop policy if exists "Users can insert their own budget limits" on budget_limits;
    drop policy if exists "Users can update their own budget limits" on budget_limits;
    drop policy if exists "Users can delete their own budget limits" on budget_limits;
exception
    when undefined_object then null;
end $$;


create policy "Users can view their own budget limits"
  on budget_limits for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own budget limits"
  on budget_limits for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own budget limits"
  on budget_limits for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own budget limits"
  on budget_limits for delete
  using ( auth.uid() = user_id );

-- New Table: Billing Cycles (30-Day Tracking)
create table if not exists billing_cycles (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  start_date timestamp with time zone not null,
  end_date timestamp with time zone not null,
  is_active boolean default true not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table billing_cycles enable row level security;

do $$
begin
    drop policy if exists "Users can view their own billing cycles" on billing_cycles;
    drop policy if exists "Users can insert their own billing cycles" on billing_cycles;
    drop policy if exists "Users can update their own billing cycles" on billing_cycles;
exception
    when undefined_object then null;
end $$;

create policy "Users can view their own billing cycles"
  on billing_cycles for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own billing cycles"
  on billing_cycles for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own billing cycles"
  on billing_cycles for update
  using ( auth.uid() = user_id );

-- New Table: Recurring Expenses
create table if not exists recurring_expenses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  amount numeric not null,
  deduct_from text not null check (deduct_from in ('balance', 'savings')),
  frequency_days integer default 30 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table recurring_expenses enable row level security;

do $$
begin
    drop policy if exists "Users can view their own recurring expenses" on recurring_expenses;
    drop policy if exists "Users can insert their own recurring expenses" on recurring_expenses;
    drop policy if exists "Users can update their own recurring expenses" on recurring_expenses;
    drop policy if exists "Users can delete their own recurring expenses" on recurring_expenses;
exception
    when undefined_object then null;
end $$;

create policy "Users can view their own recurring expenses"
  on recurring_expenses for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own recurring expenses"
  on recurring_expenses for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own recurring expenses"
  on recurring_expenses for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own recurring expenses"
  on recurring_expenses for delete
  using ( auth.uid() = user_id );

-- NEW FEATURES: ADVANCED CYCLE MANAGEMENT & SOFT ARCHIVE SYSTEM --

-- 1. Add Archive Flags to Transactions Safely
alter table transactions add column if not exists is_archived boolean default false;
alter table transactions add column if not exists cycle_id text;

-- 2. New Table: Cycles (Archived Historical Metrics)
create table if not exists cycles (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  start_date timestamp with time zone not null,
  end_date timestamp with time zone not null,
  total_deposit numeric default 0 not null,
  total_spent numeric default 0 not null,
  savings_transferred numeric default 0 not null,
  is_active boolean default true not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table cycles enable row level security;

do $$
begin
    drop policy if exists "Users can view their own cycles" on cycles;
    drop policy if exists "Users can insert their own cycles" on cycles;
    drop policy if exists "Users can update their own cycles" on cycles;
    drop policy if exists "Users can delete their own cycles" on cycles;
exception
    when undefined_object then null;
end $$;

create policy "Users can view their own cycles"
  on cycles for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own cycles"
  on cycles for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own cycles"
  on cycles for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own cycles"
  on cycles for delete
  using ( auth.uid() = user_id );
