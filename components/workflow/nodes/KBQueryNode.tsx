import React, { useState, useEffect } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Database, Search, MoreHorizontal, CheckCircle2, XCircle, AlertCircle, Clock, Trash2, Settings2 } from 'lucide-react';
import { api } from '@/lib/api';

interface KBQueryNodeData {
    label: string;
    type: 'KNOWLEDGE_BASE';
    config: {
        knowledgeBaseId?: string;
        query?: string;
        topK?: number;
    };
    executionStatus?: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
    executionResult?: {
        status: 'COMPLETED' | 'FAILED' | 'SKIPPED';
        output?: any;
        error?: string;
        startTime?: string;
        endTime?: string;
    };
    onEdit?: (nodeId: string) => void;
    onDelete?: (nodeId: string) => void;
    onConfigChange?: (nodeId: string, config: any) => void;
}

export const KBQueryNode: React.FC<NodeProps<KBQueryNodeData>> = ({ id, data, selected }) => {
    const [showResult, setShowResult] = useState(false);
    const [knowledgeBases, setKnowledgeBases] = useState<any[]>([]);

    useEffect(() => {
        // Fetch available knowledge bases
        const fetchKBs = async () => {
            try {
                // Assuming we have an API to get KBs. If not, we might need to add it or use tools.
                // For now, let's try to fetch tools and filter for knowledge_base type if specific endpoint doesn't exist
                // Or better, add a specific endpoint in api.ts if needed.
                // Let's assume api.getKnowledgeBases() exists or we use a generic call
                const res = await api.get('/api/knowledge-bases');
                setKnowledgeBases(res);
            } catch (error) {
                console.error("Failed to fetch knowledge bases", error);
            }
        };
        fetchKBs();
    }, []);

    const handleEdit = () => {
        data.onEdit?.(id);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        data.onDelete?.(id);
    };

    const getStatusColor = (status?: string) => {
        switch (status) {
            case 'running': return 'text-blue-500 animate-pulse';
            case 'completed': return 'text-green-500';
            case 'failed': return 'text-red-500';
            case 'skipped': return 'text-slate-400';
            default: return 'text-slate-300';
        }
    };

    const getStatusIcon = (status?: string) => {
        switch (status) {
            case 'running': return <Clock className="w-3.5 h-3.5 animate-spin" />;
            case 'completed': return <CheckCircle2 className="w-3.5 h-3.5" />;
            case 'failed': return <XCircle className="w-3.5 h-3.5" />;
            case 'skipped': return <AlertCircle className="w-3.5 h-3.5" />;
            default: return <div className="w-2 h-2 rounded-full bg-slate-200" />;
        }
    };

    return (
        <div
            className={`
                group relative min-w-[280px] max-w-[320px]
                bg-white rounded-xl shadow-sm border transition-all duration-200
                ${data.executionStatus === 'running' ? 'ring-2 ring-amber-500 border-amber-500 shadow-lg shadow-amber-500/20' : ''}
                ${data.executionStatus === 'completed' ? 'ring-2 ring-green-500 border-green-500 shadow-lg shadow-green-500/20' : ''}
                ${data.executionStatus === 'failed' ? 'ring-2 ring-red-500 border-red-500 shadow-lg shadow-red-500/20' : ''}
                ${selected && !data.executionStatus
                    ? `ring-2 ring-offset-2 ring-amber-400 border-amber-400`
                    : (!data.executionStatus ? 'border-slate-200 hover:border-amber-300 hover:shadow-md' : '')
                }
            `}
        >
            {/* Inputs */}
            <Handle
                type="target"
                position={Position.Top}
                id="top"
                className="w-3 h-3 bg-white border-2 border-slate-300 group-hover:border-amber-500 group-hover:bg-amber-50 transition-colors"
            />
            <Handle
                type="target"
                position={Position.Left}
                id="left"
                style={{ top: '30%' }}
                className="w-3 h-3 bg-white border-2 border-slate-300 group-hover:border-amber-500 group-hover:bg-amber-50 transition-colors"
            />

            {/* Header */}
            <div className="px-4 py-3 rounded-t-xl flex items-center justify-between bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-amber-500/20 rounded-lg backdrop-blur-sm text-amber-600 shadow-sm">
                        <Database className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-slate-800 tracking-wide">
                            {data.label}
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">
                            KNOWLEDGE RETRIEVAL
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {selected && (
                        <button
                            onClick={handleDelete}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Body */}
            <div className="p-3 bg-white rounded-b-xl space-y-3">
                {/* Knowledge Base Selection Preview */}
                <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Knowledge Base</label>
                    <div className="text-xs text-slate-700 font-medium bg-slate-50 px-2 py-1.5 rounded border border-slate-100 truncate">
                        {knowledgeBases.find(kb => kb.id === data.config.knowledgeBaseId)?.name || data.config.knowledgeBaseId || 'Select Knowledge Base...'}
                    </div>
                </div>

                {/* Query Preview */}
                <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Search Query</label>
                    <div className="text-xs text-slate-600 bg-slate-50 px-2 py-1.5 rounded border border-slate-100 truncate flex items-center gap-2">
                        <Search className="w-3 h-3 text-slate-400" />
                        {data.config.query || 'Enter search query...'}
                    </div>
                </div>

                {/* Edit Button */}
                <button
                    onClick={handleEdit}
                    className="w-full py-1.5 text-xs font-medium text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                    <Settings2 className="w-3 h-3" />
                    Configure
                </button>

                {/* Status Bar */}
                {data.executionStatus && (
                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div className={`flex items-center gap-1.5 text-xs font-medium ${getStatusColor(data.executionStatus)}`}>
                            {getStatusIcon(data.executionStatus)}
                            <span className="capitalize">{data.executionStatus}</span>
                        </div>

                        {data.executionResult && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowResult(!showResult);
                                }}
                                className="text-[10px] text-slate-400 hover:text-amber-500 flex items-center gap-1 transition-colors"
                            >
                                <MoreHorizontal className="w-3 h-3" />
                                {showResult ? 'Hide Output' : 'View Output'}
                            </button>
                        )}
                    </div>
                )}

                {/* Result Expand */}
                {showResult && data.executionResult && (
                    <div className="mt-2 p-2 bg-slate-900 rounded-lg overflow-hidden animate-in slide-in-from-top-2 duration-200">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] text-slate-400 font-mono">RETRIEVED CONTEXT</span>
                            <span className="text-[10px] text-slate-500">
                                {data.executionResult.startTime ? new Date(data.executionResult.startTime).toLocaleTimeString() : ''}
                            </span>
                        </div>
                        <pre className="text-[10px] text-green-400 font-mono whitespace-pre-wrap max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
                            {data.executionResult.error
                                ? <span className="text-red-400">{data.executionResult.error}</span>
                                : (typeof data.executionResult.output?.context === 'string'
                                    ? data.executionResult.output.context || 'No context retrieved'
                                    : JSON.stringify(data.executionResult.output, null, 2))
                            }
                        </pre>
                    </div>
                )}
            </div>

            {/* Outputs */}
            <Handle
                type="source"
                position={Position.Bottom}
                id="bottom"
                className="w-3 h-3 bg-white border-2 border-slate-300 group-hover:border-amber-500 group-hover:bg-amber-50 transition-colors"
            />
            <Handle
                type="source"
                position={Position.Right}
                id="right"
                style={{ top: '70%' }}
                className="w-3 h-3 bg-white border-2 border-slate-300 group-hover:border-amber-500 group-hover:bg-amber-50 transition-colors"
            />
        </div>
    );
};
