import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard, Users, FileText, Send,
    ClipboardList, HelpCircle,
    Shield, ChevronLeft, Zap, Image,
} from 'lucide-react';

const MAIN_MENU = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/users', icon: Users, label: 'Users' },
    { to: '/templates', icon: FileText, label: 'Templates' },
    { to: '/bulk-deploy', icon: Send, label: 'Bulk Deploy' },
    { to: '/gallery', icon: Image, label: 'Gallery' },
];

const GENERAL = [
    { to: '/audit', icon: ClipboardList, label: 'Audit Log' },
];

function NavItem({ to, icon: Icon, label, collapsed }) {
    return (
        <NavLink
            to={to}
            end={to === '/'}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    collapsed ? 'justify-center px-2' : ''
                } ${
                    isActive
                        ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-sm'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
                }`
            }
        >
            <Icon size={16} strokeWidth={2} className="shrink-0" />
            {!collapsed && <span className="flex-1">{label}</span>}
        </NavLink>
    );
}

export default function Sidebar({ collapsed, onToggle }) {
    return (
        <aside
            className={`h-screen bg-white border-r border-gray-100 flex flex-col shrink-0 transition-all duration-300 ease-in-out ${
                collapsed ? 'w-16' : 'w-56'
            }`}
        >
            {/* Logo */}
            <div className={`flex items-center border-b border-gray-100 px-3 py-4 ${collapsed ? 'justify-center' : 'justify-between px-4'}`}>
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center shadow-sm shrink-0">
                        <Shield size={15} className="text-white" strokeWidth={2.5} />
                    </div>
                    {!collapsed && (
                        <span className="font-bold text-gray-900 text-base truncate">SignSync</span>
                    )}
                </div>
                {!collapsed && (
                    <button
                        onClick={onToggle}
                        className="text-gray-300 hover:text-gray-600 transition-colors shrink-0"
                    >
                        <ChevronLeft size={16} />
                    </button>
                )}
            </div>

            {/* Collapse toggle when closed */}
            {collapsed && (
                <button
                    onClick={onToggle}
                    className="mx-auto mt-2 w-8 h-8 flex items-center justify-center rounded-xl text-gray-300 hover:text-gray-600 hover:bg-gray-50 transition-colors"
                >
                    <ChevronLeft size={16} className="rotate-180" />
                </button>
            )}

            {/* Nav */}
            <div className="flex-1 p-2 flex flex-col gap-4 overflow-y-auto">
                <div>
                    {!collapsed && (
                        <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-widest px-3 mb-2">
                            Main Menu
                        </p>
                    )}
                    <nav className="space-y-0.5">
                        {MAIN_MENU.map(item => (
                            <NavItem key={item.to} {...item} collapsed={collapsed} />
                        ))}
                    </nav>
                </div>

                <div>
                    {!collapsed && (
                        <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-widest px-3 mb-2">
                            General
                        </p>
                    )}
                    <nav className="space-y-0.5">
                        {GENERAL.map(item => (
                            <NavItem key={item.to} {...item} collapsed={collapsed} />
                        ))}
                        <button
                            title={collapsed ? 'Help Desk' : undefined}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-all ${collapsed ? 'justify-center px-2' : ''}`}
                        >
                            <HelpCircle size={16} strokeWidth={2} className="shrink-0" />
                            {!collapsed && 'Help Desk'}
                        </button>
                    </nav>
                </div>
            </div>

            {/* Upgrade card — hidden when collapsed */}
            {!collapsed && (
                <div className="p-3">
                    <div className="bg-gradient-to-br from-rose-500 via-pink-600 to-rose-700 rounded-2xl p-4 text-white">
                        <div className="flex items-center gap-1.5 mb-1">
                            <Zap size={14} className="text-yellow-300" fill="currentColor" />
                            <p className="font-semibold text-sm">Upgrade Pro!</p>
                        </div>
                        <p className="text-xs opacity-75 mb-3 leading-relaxed">
                            Higher productivity with better organization
                        </p>
                        <button className="w-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1.5 border border-white/20">
                            <Zap size={11} />
                            Upgrade
                        </button>
                    </div>
                </div>
            )}
        </aside>
    );
}
