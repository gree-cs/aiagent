import React from 'react';
import { MessageSquare, Database, GitBranch, BookOpen, Globe, Play } from "lucide-react";

interface TemplateCardProps {
    template: any;
    onUse: (template: any) => void;
}

const iconMap: any = {
    'MessageSquare': MessageSquare,
    'Database': Database,
    'GitBranch': GitBranch,
    'BookOpen': BookOpen,
    'Globe': Globe,
};

export function TemplateCard({ template, onUse }: TemplateCardProps) {
    const Icon = iconMap[template.categoryIcon] || MessageSquare;

    return (
        <div className="flex flex-col h-full bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
            <div className="p-6 flex-grow">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-indigo-50 rounded-lg group-hover:bg-indigo-100 transition-colors">
                        <Icon className="h-6 w-6 text-indigo-600" />
                    </div>
                    {template.isBuiltIn && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                            官方
                        </span>
                    )}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2 line-clamp-1" title={template.name}>
                    {template.name}
                </h3>
                <p className="text-sm text-slate-500 line-clamp-3 h-[60px]">
                    {template.description}
                </p>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                    {template.usageCount} 次使用
                </span>
                <button
                    onClick={() => onUse(template)}
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                >
                    <Play className="mr-1.5 h-3.5 w-3.5" />
                    使用
                </button>
            </div>
        </div>
    );
}
