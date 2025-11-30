"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Wrench, ChevronDown, ChevronUp } from "lucide-react";

interface Tool {
    id: string;
    type: string;
    name: string;
    description: string;
    enabled?: boolean;
}

interface Props {
    conversationId: string | null;
}

export default function ToolSelector({ conversationId }: Props) {
    const [tools, setTools] = useState<Tool[]>([]);
    const [expanded, setExpanded] = useState(true);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (conversationId) {
            loadTools();
        }
    }, [conversationId]);

    const loadTools = async () => {
        if (!conversationId) return;

        setLoading(true);
        try {
            // Get all available tools
            const allTools = await api.get("/api/tools");

            // Get enabled tools for this conversation
            const conversationTools = await api.get(`/api/tools/conversations/${conversationId}`);

            // Merge enabled status
            const enabledToolIds = new Set(
                conversationTools
                    .filter((ct: any) => ct.enabled)
                    .map((ct: any) => ct.toolId)
            );

            const mergedTools = allTools.map((tool: Tool) => ({
                ...tool,
                enabled: enabledToolIds.has(tool.id)
            }));

            setTools(mergedTools);
        } catch (error) {
            console.error("Failed to load tools", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleTool = async (toolId: string, currentlyEnabled: boolean) => {
        if (!conversationId) return;

        try {
            if (currentlyEnabled) {
                await api.post(`/api/tools/conversations/${conversationId}/disable/${toolId}`, {});
            } else {
                await api.post(`/api/tools/conversations/${conversationId}/enable/${toolId}`, {});
            }

            // Update local state
            setTools(tools.map(t =>
                t.id === toolId ? { ...t, enabled: !currentlyEnabled } : t
            ));
        } catch (error) {
            console.error("Failed to toggle tool", error);
        }
    };

    const syncWorkflows = async () => {
        try {
            await api.post("/api/tools/sync-workflows", {});
            loadTools(); // Reload after sync
        } catch (error) {
            console.error("Failed to sync workflows", error);
        }
    };

    if (!conversationId) return null;

    const groupedTools = tools.reduce((acc, tool) => {
        if (!acc[tool.type]) acc[tool.type] = [];
        acc[tool.type].push(tool);
        return acc;
    }, {} as Record<string, Tool[]>);

    const enabledCount = tools.filter(t => t.enabled).length;
    const typeLabels: Record<string, string> = {
        'workflow': '🔄 Workflows',
        'knowledge_base': '📚 Knowledge Bases',
        'mcp': '🔌 MCP Connectors',
        'custom': '🛠️ Custom Tools'
    };

    return (
        <div className="border-b border-slate-200 glass-panel bg-white/50">
            {/* Header */}
            <div
                onClick={() => setExpanded(!expanded)}
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <Wrench size={18} className="text-blue-500" />
                    <span className="font-semibold text-slate-800">AI Tools</span>
                    {enabledCount > 0 && (
                        <span className="px-2 py-0.5 text-xs bg-blue-50 text-blue-600 rounded-full border border-blue-200">
                            {enabledCount} enabled
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {loading && <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />}
                    {expanded ? <ChevronUp size={18} className="text-slate-500" /> : <ChevronDown size={18} className="text-slate-500" />}
                </div>
            </div>

            {/* Tool List */}
            {expanded && (
                <div className="p-4 pt-0 space-y-4 max-h-96 overflow-y-auto">
                    {loading ? (
                        <div className="text-center text-slate-400 text-sm py-8">
                            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            Loading tools...
                        </div>
                    ) : Object.keys(groupedTools).length === 0 ? (
                        <div className="text-center py-8 space-y-3">
                            <div className="text-4xl">🛠️</div>
                            <p className="text-slate-400 text-sm">No tools available</p>
                            <button
                                onClick={syncWorkflows}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors shadow-sm"
                            >
                                Sync Workflows
                            </button>
                            <p className="text-xs text-slate-500">
                                Create workflows in the workflow editor, then sync them here
                            </p>
                        </div>
                    ) : (
                        <>
                            {enabledCount === 0 && (
                                <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700 flex items-center gap-2">
                                    <span>💡</span> Enable tools to let AI automatically use them during conversations
                                </div>
                            )}
                            {Object.entries(groupedTools).map(([type, typeTools]) => (
                                <div key={type}>
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="text-xs text-slate-500 uppercase font-semibold">
                                            {typeLabels[type] || '🛠️ ' + type}
                                        </div>
                                        <div className="text-xs text-slate-400">
                                            {typeTools.filter(t => t.enabled).length}/{typeTools.length}
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        {typeTools.map((tool) => (
                                            <div
                                                key={tool.id}
                                                className={`flex items-start gap-3 p-3 rounded-lg transition-all ${tool.enabled
                                                    ? 'bg-blue-50 border border-blue-200'
                                                    : 'bg-white border border-slate-200 hover:bg-slate-50'
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={tool.enabled || false}
                                                    onChange={() => toggleTool(tool.id, tool.enabled || false)}
                                                    className="mt-1 w-4 h-4 accent-blue-600 cursor-pointer"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-sm font-medium flex items-center gap-2 text-slate-800">
                                                        {tool.name}
                                                        {tool.enabled && (
                                                            <span className="text-xs text-blue-600 font-semibold">✓ Active</span>
                                                        )}
                                                    </div>
                                                    {tool.description && (
                                                        <div className="text-xs text-slate-500 mt-1 line-clamp-2">
                                                            {tool.description}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
