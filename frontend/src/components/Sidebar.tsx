import React, { useState } from 'react';
import {
  LayoutDashboardIcon,
  HistoryIcon,
  LogOutIcon,
  MenuIcon,
  XIcon } from
'lucide-react';
interface SidebarProps {
  activeTab: 'dashboard' | 'history';
  onNavigate: (tab: 'dashboard' | 'history') => void;
  onLogout: () => void;
}
export function Sidebar({ activeTab, onNavigate, onLogout }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const navItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboardIcon
  },
  {
    id: 'history',
    label: 'History',
    icon: HistoryIcon
  }] as
  const;
  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed bottom-4 right-4 z-50 bg-blue-600 text-white p-3 rounded-full shadow-lg">
        
        {isOpen ?
        <XIcon className="w-6 h-6" /> :

        <MenuIcon className="w-6 h-6" />
        }
      </button>

      {/* Sidebar */}
      <aside
        className={`
        fixed md:static inset-y-0 left-0 z-40
        w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-xl">
            C
          </div>
          <span className="text-xl font-bold tracking-tight">Feedback Sys</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left
                  ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}
                `}>
                
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>);

          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors text-left">
            
            <LogOutIcon className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isOpen &&
      <div
        className="fixed inset-0 bg-black/50 z-30 md:hidden"
        onClick={() => setIsOpen(false)} />

      }
    </>);

}