import React, { useState, useEffect } from 'react';
import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { Search, Link as LinkIcon, CheckCircle2, XCircle, AlertCircle, Clock, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchNodeData {
    label: string;
    config: {
        query?: string;
    };
    executionStatus?: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
    executionResult?: {
        status: string;
        output: any;
        error?: string;
        startTime?: string;
        endTime?: string;
    };
    onEdit?: (nodeId: string) => void;
    onDelete?: (nodeId: string) => void;
}

const SearchNode: React.FC<NodeProps<SearchNodeData>> = ({ id, data, selected }) => {
    const [query, setQuery] = useState(data.config.query || '');
    const { setNodes } = useReactFlow();

    // Sync local state with global state when data changes
    useEffect(() => {
        setQuery(data.config.query || '');
    }, [data.config?.query]);

    const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newQuery = e.target.value;
        setQuery(newQuery);

        // Propagate change to React Flow store
        setNodes((nodes) =>
            nodes.map((node) =>
                node.id === id
                    ? {
                        ...node,
                        data: {
                            ...node.data,
                            config: {
                                ...node.data.config,
                                query: newQuery,
                            },
                        },
                    }
                    : node
            )
        );
    };

    const getStatusColor = () => {
        switch (data.executionStatus) {
            case 'running': return 'border-blue-500 ring-2 ring-blue-200';
            case 'completed': return 'border-green-500 ring-2 ring-green-200';
            case 'failed': return 'border-red-500 ring-2 ring-red-200';
            default: return selected ? 'border-purple-500 ring-2 ring-purple-200' : 'border-slate-200 hover:border-purple-300';
        }
    };

    const getStatusIcon = () => {
        switch (data.executionStatus) {
            case 'running': return <div className="w-3 h-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />;
            case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
            case 'failed': return <XCircle className="w-4 h-4 text-red-500" />;
            default: return <Search className="w-4 h-4 text-purple-500" />;
        }
    };

    return (
        <div className={cn(
            "w-80 bg-white rounded-xl shadow-sm border transition-all duration-200",
            getStatusColor()
        )}>
            {/* Header */}
            <div className="px-4 py-3 rounded-t-xl flex items-center justify-between bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-purple-500/20 rounded-lg backdrop-blur-sm text-purple-600 shadow-sm">
                        <Search className="w-4 h-4" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-slate-800">Web Search</h3>
                        <p className="text-[10px] text-slate-500 font-medium">Real-time web results</p>
                    </div>
                </div>
                {getStatusIcon()}
            </div>

            {/* Body */}
            <div className="p-3 bg-white rounded-b-xl space-y-3">
                <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <Search className="w-3 h-3" /> Search Query
                    </label>
                    <div className="relative group">
                        <input
                            type="text"
                            value={query}
                            onChange={handleQueryChange}
                            placeholder="e.g. {{topic}} or latest AI news"
                            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-all placeholder:text-slate-400"
                        />
                        <p className="text-[9px] text-slate-400 mt-1 pl-1">
                            Supports variables like <code className="bg-slate-100 px-1 rounded text-purple-600">{"{{topic}}"}</code>
                        </p>
                    </div>
                </div>

                {/* Status & Output */}
                {data.executionStatus === 'completed' && data.executionResult?.output && (
                    <div className="mt-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-medium text-slate-500">
                                Results: {data.executionResult.output.count || 0}
                            </span>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(data.executionResult.endTime || '').toLocaleTimeString()}
                            </span>
                        </div>
                        <div className="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 max-h-32 overflow-y-auto font-mono whitespace-pre-wrap">
                            {typeof data.executionResult.output.text === 'string'
                                ? data.executionResult.output.text
                                : JSON.stringify(data.executionResult.output, null, 2)}
                        </div>
                    </div>
                )}

                {data.executionStatus === 'failed' && (
                    <div className="mt-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span className="line-clamp-2">{data.executionResult?.error || 'Unknown Error'}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Handles */}
            <Handle type="target" position={Position.Left} className="w-3 h-3 !bg-slate-400 border-2 border-white" />
            <Handle type="source" position={Position.Right} className="w-3 h-3 !bg-purple-500 border-2 border-white" />
        </div>
    );
};

export default SearchNode;
