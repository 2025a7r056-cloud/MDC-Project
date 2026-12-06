'use client';

import React from 'react';
import {
  LayoutDashboard,
  Share2,
  BrainCircuit,
  Users,
  CircleDollarSign,
  Briefcase,
  AlertOctagon,
  FileUp,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bot,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenAssistant: () => void;
  stats: {
    entityCount: number;
    relationCount: number;
    alertCount: number;
    activeCasesCount: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  onOpenAssistant,
  stats,
}) => {
  const primaryNav = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'network', label: 'Network Graph', icon: Share2 },
    { id: 'transactions', label: 'Transactions', icon: CircleDollarSign },
    { id: 'entities', label: 'Entities', icon: Users },
    { id: 'ai', label: 'AI Insights', icon: BrainCircuit },
    { id: 'cases', label: 'Cases', icon: Briefcase },
    {
      id: 'alerts',
      label: 'Alerts',
      icon: AlertOctagon,
      badge: stats.alertCount > 0 ? `${stats.alertCount}` : null,
      badgeColor: 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400 border-red-300 dark:border-red-500/40 font-bold',
    },
  ];

  const systemNav = [
    { id: 'import-export', label: 'Import / Export', icon: FileUp },
    { id: 'audit', label: 'Audit Logs', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderNavItem = (item: { id: string; label: string; icon: any; badge?: string | null; badgeColor?: string }) => {
    const Icon = item.icon;
    const isActive = currentTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => onSelectTab(item.id)}
        title={collapsed ? item.label : undefined}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all group relative ${
          isActive
            ? 'bg-sky-50/90 dark:bg-[#1f1b16] text-sky-800 dark:text-[#f4ede1] border border-sky-200/80 dark:border-[#42392e] font-semibold shadow-xs'
            : 'text-slate-600 dark:text-[#a89f8d] hover:text-slate-900 dark:hover:text-[#f4ede1] hover:bg-slate-100/70 dark:hover:bg-[#1a1714]'
        }`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 transition ${
            isActive ? 'text-sky-600 dark:text-[#dfd5bf]' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-[#ded0bc]'
          }`}
        />

        {!collapsed && (
          <div className="flex-1 flex items-center justify-between truncate text-left">
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${item.badgeColor}`}>
                {item.badge}
              </span>
            )}
          </div>
        )}

        {isActive && (
          <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-sky-600 dark:bg-[#d4c5a9] rounded-r"></div>
        )}
      </button>
    );
  };

  return (
    <aside
      className={`relative flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900/95 transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Navigation Links */}
      <div className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {primaryNav.map(renderNavItem)}

        <div className="my-3 border-t border-slate-200 dark:border-slate-800/80" />
        {!collapsed && (
          <div className="px-3 pb-1 text-[10px] uppercase tracking-wider text-slate-400 dark:text-[#736b5d] font-medium">
            Tools
          </div>
        )}
        {systemNav.map(renderNavItem)}
      </div>

      {/* Ask AI Quick Launcher */}
      <div className="p-2 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={onOpenAssistant}
          className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-[#14120f] hover:bg-sky-50/50 dark:hover:bg-[#1a1714] border border-slate-200 dark:border-[#2f2922] hover:border-sky-300 dark:hover:border-[#524638] transition group shadow-xs ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
          title="Ask AI (Ctrl+K)"
        >
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-indigo-600 dark:text-[#dfd5bf]" />
            {!collapsed && (
              <span className="text-xs font-semibold text-slate-900 dark:text-[#f4ede1]">
                Ask AI
              </span>
            )}
          </div>
          {!collapsed && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-[#24201a] text-indigo-700 dark:text-[#dfd5bf] border border-indigo-200 dark:border-[#4d4233]">
              Ctrl+K
            </span>
          )}
        </button>
      </div>

      {/* Collapse / Expand Toggle Button */}
      <div className="p-2 border-t border-slate-200 dark:border-slate-800 flex justify-end">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
