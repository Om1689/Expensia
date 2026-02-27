import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, WalletCards, Target, Flag, Settings as SettingsIcon, LogOut, ChevronLeft, ChevronRight, Archive } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: WalletCards },
    { name: 'Budget', path: '/budget', icon: Target },
    { name: 'Goals', path: '/goals', icon: Flag },
    { name: 'Archive', path: '/archive', icon: Archive },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
];

export const AppLayout: React.FC = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { signOut, user } = useAuth();
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className="flex h-screen bg-bg-color text-text-primary overflow-hidden">
            {/* Desktop & Mobile Persistent Sidebar */}
            <aside
                className={`flex flex-col ${isCollapsed ? 'w-24' : 'w-72'} transition-all duration-300 ease-in-out gaming-sidebar z-50`}
            >
                {/* Collapse Toggle */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="absolute -right-4 top-9 flex items-center justify-center w-8 h-8 rounded-full bg-[#050505] border border-[#ff2e2e]/30 text-white hover:text-[#ff2e2e] hover:border-[#ff2e2e] hover:shadow-[0_0_15px_rgba(255,46,46,0.4)] transition-all duration-200 z-50 hidden md:flex"
                    title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                >
                    {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                </button>

                {/* Logo Section */}
                <div className={`pt-10 pb-6 flex items-center ${isCollapsed ? 'justify-center' : 'px-8 gap-4'}`}>
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[#ff2e2e] to-[#600000] flex items-center justify-center shadow-[0_0_25px_rgba(255,46,46,0.6)] border border-[#ff2e2e]/50">
                        <span className="font-bold text-white text-xl leading-none">₹</span>
                    </div>
                </div>

                {/* Navigation Items (Vertically Centered) */}
                <nav className="flex-1 px-5 py-8 flex flex-col justify-center gap-5 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path));

                        return (
                            <button
                                key={item.path}
                                onClick={() => navigate(item.path)}
                                className={`nav-badge ${isActive ? 'nav-badge-active' : ''} ${isCollapsed ? 'justify-center px-0 rounded-xl' : ''}`}
                                title={isCollapsed ? item.name : undefined}
                            >
                                <Icon
                                    size={24}
                                    className="nav-badge-icon"
                                />
                                {!isCollapsed && (
                                    <span className="nav-badge-text">
                                        {item.name}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col relative overflow-y-auto overflow-x-hidden bg-bg-color">

                {/* Premium Top Bar */}
                <header className="sticky top-0 z-40 h-[70px] bg-gradient-to-r from-[#000000] to-[#1a0000] border-b border-[#ff2e2e]/20 shadow-[0_4px_20px_rgba(255,46,46,0.15)] px-6 flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-br from-[#ff2e2e] to-[#ff6b6b] bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(255,46,46,0.6)]">
                            Expensia
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-[#2a0000] to-[#000] border border-[#ff2e2e]/30 shadow-[0_0_15px_rgba(255,46,46,0.2)]">
                            <span className="text-sm font-bold text-white uppercase">{user?.email?.[0] || 'U'}</span>
                        </div>
                        <button
                            onClick={() => signOut()}
                            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#050505] border border-[#ff2e2e]/30 text-white hover:text-[#ff2e2e] hover:border-[#ff2e2e] hover:shadow-[0_0_15px_rgba(255,46,46,0.4)] transition-all duration-200"
                            title="Exit / Logout"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </header>

                <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
