import { useState } from 'react';
import { Search, Bell, HelpCircle, Mail } from 'lucide-react';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50">
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top Header */}
                <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-2 flex-1 max-w-xs bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
                        <Search size={14} className="text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none flex-1"
                        />
                        <span className="text-xs text-gray-300 font-mono">⌘K</span>
                    </div>
                    <div className="flex items-center gap-1 ml-auto">
                        <button className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors">
                            <HelpCircle size={18} />
                        </button>
                        <button className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors">
                            <Mail size={18} />
                        </button>
                        <button className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors relative">
                            <Bell size={18} />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full" />
                        </button>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center ml-2 cursor-pointer shadow-sm">
                            <span className="text-white text-xs font-bold">AD</span>
                        </div>
                    </div>
                </header>
                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
