import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, FileText, Settings, Bell, Search, User } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

const SidebarItem = ({ to, icon: Icon, label }) => {
    const location = useLocation();
    const isActive = location.pathname === to;

    return (
        <Link
            to={to}
            className="relative group"
        >
            {isActive && (
                <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-blue-50 rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
            )}
            <div className={clsx(
                'relative flex items-center gap-3 px-4 py-3 rounded-xl transition-colors z-10',
                isActive ? 'text-blue-700 font-medium' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            )}>
                <Icon size={20} className={isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'} />
                <span>{label}</span>
            </div>
        </Link>
    );
};

const Layout = ({ children }) => {
    return (
        <div className="flex h-screen bg-slate-50/50">
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-slate-200/60 flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20">
                <div className="p-8">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <span className="text-white font-bold text-lg">Q</span>
                        </div>
                        <h1 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                            QualityCheck
                        </h1>
                    </div>
                </div>

                <nav className="flex-1 px-6 space-y-2">
                    <p className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Menu</p>
                    <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" />
                    <SidebarItem to="/new" icon={PlusCircle} label="New Scan" />
                    <SidebarItem to="/reports" icon={FileText} label="Reports" />
                </nav>

                <div className="p-6 border-t border-slate-100">
                    <div className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-slate-700 cursor-pointer transition-colors">
                        <Settings size={20} />
                        <span className="text-sm font-medium">Settings</span>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden relative">
                {/* Top Header */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-8 z-10 sticky top-0">
                    <div className="flex items-center gap-4 bg-slate-100/50 px-4 py-2 rounded-full border border-slate-200/50 w-96">
                        <Search size={18} className="text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            className="bg-transparent border-none outline-none text-sm w-full text-slate-600 placeholder:text-slate-400"
                        />
                    </div>

                    <div className="flex items-center gap-6">
                        <button className="relative text-slate-500 hover:text-slate-700 transition-colors">
                            <Bell size={20} />
                            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-medium text-slate-700">Admin User</p>
                                <p className="text-xs text-slate-400">DevOps Engineer</p>
                            </div>
                            <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 border-2 border-white shadow-sm">
                                <User size={20} />
                            </div>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-auto p-8 scroll-smooth">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Layout;
