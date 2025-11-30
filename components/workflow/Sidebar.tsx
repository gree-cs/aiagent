import React, { useState } from 'react';
import {
  Bot, Globe, GitBranch, Repeat, PlayCircle, StopCircle,
  AlertCircle, BookOpen, ChevronDown, ChevronRight,
  Cpu, Network, Database, Layout
} from 'lucide-react';
import { getAllNodeTypeConfigs } from '@/lib/nodeTypes';

interface SidebarProps {
  onDragStart: (event: React.DragEvent, nodeType: string, label: string) => void;
}

export default function Sidebar({ onDragStart }: SidebarProps) {
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    'ai': true,
    'logic': true,
    'external': true,
    'data': true
  });

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  // Get configs from registry to ensure consistency
  const allConfigs = getAllNodeTypeConfigs();

  // Group by category
  const categories = {
    'ai': {
      label: 'AI Capability',
      icon: Bot,
      color: 'text-blue-500',
      items: allConfigs.filter(c => c.category === 'ai')
    },
    'logic': {
      label: 'Logic & Flow',
      icon: GitBranch,
      color: 'text-purple-500',
      items: allConfigs.filter(c => c.category === 'logic')
    },
    'external': {
      label: 'External Tools',
      icon: Globe,
      color: 'text-emerald-500',
      items: allConfigs.filter(c => c.category === 'external')
    },
    'data': {
      label: 'Data Processing',
      icon: Database,
      color: 'text-orange-500',
      items: allConfigs.filter(c => c.category === 'data')
    }
  };

  // Helper to get icon component (since configs store icon name string)
  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'brain': return Bot;
      case 'globe': return Globe;
      case 'git-branch': return GitBranch;
      case 'rotate-ccw': return Repeat;
      case 'play-circle': return PlayCircle;
      case 'stop-circle': return StopCircle;
      case 'book-open': return BookOpen;
      case 'tool': return Cpu;
      default: return AlertCircle;
    }
  };

  const handleDragStart = (event: React.DragEvent, nodeType: string, label: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
    onDragStart(event, nodeType, label);
  };

  return (
    <aside className="w-64 glass-panel border-r border-slate-200 flex flex-col bg-white/50 h-full">
      <div className="p-4 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Layout className="w-4 h-4 text-slate-500" />
          Components
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
        {Object.entries(categories).map(([key, category]) => {
          if (category.items.length === 0) return null;

          const isExpanded = expandedCategories[key];
          const CategoryIcon = category.icon;

          return (
            <div key={key} className="select-none">
              <button
                onClick={() => toggleCategory(key)}
                className="w-full flex items-center justify-between p-2 text-xs font-semibold text-slate-600 hover:bg-slate-100/50 rounded-lg transition-colors mb-1"
              >
                <div className="flex items-center gap-2">
                  <CategoryIcon className={`w-3.5 h-3.5 ${category.color}`} />
                  {category.label}
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                )}
              </button>

              {isExpanded && (
                <div className="space-y-2 pl-1 pr-1 pb-2">
                  {category.items.map((item) => {
                    const ItemIcon = getIconComponent(item.icon);
                    return (
                      <div
                        key={item.type}
                        className={`
                          group flex items-center gap-3 p-2.5 rounded-lg border border-slate-200/60 bg-white 
                          cursor-grab hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 
                          transition-all duration-200 active:cursor-grabbing
                        `}
                        onDragStart={(event) => handleDragStart(event, item.type, item.label)}
                        draggable
                      >
                        <div className={`
                          p-1.5 rounded-md bg-gradient-to-br ${item.backgroundColor} text-white shadow-sm
                          group-hover:scale-110 transition-transform
                        `}>
                          <ItemIcon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-slate-700 group-hover:text-blue-600 truncate">
                            {item.label}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {item.description}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-3 border-t border-slate-200 bg-slate-50/50 text-[10px] text-slate-400">
        <div className="flex justify-between items-center">
          <span>v2.0.0</span>
          <span>Ai2Agent</span>
        </div>
      </div>
    </aside>
  );
}
