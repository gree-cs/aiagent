"use client";

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { MessageSquare, Database, RotateCcw, ArrowRight, Loader2 } from 'lucide-react';

interface Template {
    id: string;
    name: string;
    description: string;
    icon: string;
    category: string;
}

export default function TemplatesPage() {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const data = await api.getTemplates();
                setTemplates(data);
            } catch (error) {
                console.error("Failed to fetch templates", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTemplates();
    }, []);

    const handleUseTemplate = async (template: Template) => {
        setCreating(template.id);
        try {
            const newName = `${template.name} (Copy)`;
            const workflow = await api.instantiateTemplate(template.id, newName);
            router.push(`/workflows/${workflow.id}`);
        } catch (error) {
            console.error("Failed to create workflow from template", error);
            alert("Failed to create workflow");
            setCreating(null);
        }
    };

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case 'message-square': return <MessageSquare className="w-6 h-6 text-blue-600" />;
            case 'database': return <Database className="w-6 h-6 text-purple-600" />;
            case 'rotate-ccw': return <RotateCcw className="w-6 h-6 text-orange-600" />;
            default: return <MessageSquare className="w-6 h-6 text-slate-400" />;
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 p-8 bg-[url('/grid-pattern.svg')]">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">
                        Workflow Templates
                    </h1>
                    <p className="text-slate-500 mt-2">Start with a pre-built workflow to save time.</p>
                </div>
                <a href="/workflows" className="text-slate-500 hover:text-blue-600 transition-colors font-medium">
                    ← Back to Workflows
                </a>
            </header>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {templates.map(template => (
                        <div
                            key={template.id}
                            className="glass-panel p-6 rounded-xl border border-slate-200 bg-white/80 hover:border-blue-300 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/5 group"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 rounded-lg bg-slate-50 group-hover:bg-blue-50 transition-colors">
                                    {getIcon(template.icon)}
                                </div>
                                <span className="text-xs font-medium px-2 py-1 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                                    {template.category}
                                </span>
                            </div>

                            <h3 className="text-xl font-semibold mb-2 group-hover:text-blue-600 transition-colors text-slate-900">
                                {template.name}
                            </h3>
                            <p className="text-slate-500 text-sm mb-6 h-10 line-clamp-2">
                                {template.description}
                            </p>

                            <button
                                onClick={() => handleUseTemplate(template)}
                                disabled={creating === template.id}
                                className="w-full py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                            >
                                {creating === template.id ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        Use Template
                                        <ArrowRight className="w-4 h-4" />
                                    </>
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
