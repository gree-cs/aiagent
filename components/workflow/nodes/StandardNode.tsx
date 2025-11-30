import React, { useState } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import {
    Bot, Globe, BookOpen, PlayCircle, StopCircle, FileText,
    CheckCircle2, XCircle, AlertCircle, Clock, MoreHorizontal,
    Settings2, Trash2
} from 'lucide-react';
import { getNodeTypeConfig } from '@/lib/nodeTypes';

interface StandardNodeData {
    label: string;
    type: any; // StepType
    config: any;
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
}

export const StandardNode: React.FC<NodeProps<StandardNodeData>> = ({ id, data, selected }) => {
    const [showResult, setShowResult] = useState(false);

    // Get dynamic config based on type
    const nodeConfig = getNodeTypeConfig(data.type);

    // Fallback if config not found
    if (!nodeConfig) return <div className="p-2 bg-red-100 text-red-500 rounded">Unknown Node Type: {data.type}</div>;

    const handleEdit = () => {
        data.onEdit?.(id);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        data.onDelete?.(id);
    };

    const getIcon = () => {
        switch (nodeConfig.icon) {
            case 'brain': return Bot;
            case 'globe': return Globe;
            case 'book-open': return BookOpen;
            case 'play-circle': return PlayCircle;
            case 'stop-circle': return StopCircle;
            default: return FileText;
        }
    };

    const Icon = getIcon();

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

    const getConfigPreview = () => {
        if (!data.config) return 'Not configured';
        if (data.type === 'LLM') return data.config.prompt || 'No prompt';
        if (data.type === 'HTTP_REQUEST') return data.config.url || 'No URL';
        if (data.type === 'KNOWLEDGE_BASE') return data.config.query || 'No query';
        return 'Configured';
    };

    return (
        <div
            className={`
                group relative min-w-[240px] max-w-[300px]
                bg-white rounded-xl shadow-sm border transition-all duration-200
                ${data.executionStatus === 'running' ? 'ring-2 ring-blue-500 border-blue-500 shadow-lg shadow-blue-500/20' : ''}
                ${data.executionStatus === 'completed' ? 'ring-2 ring-green-500 border-green-500 shadow-lg shadow-green-500/20' : ''}
                ${data.executionStatus === 'failed' ? 'ring-2 ring-red-500 border-red-500 shadow-lg shadow-red-500/20' : ''}
                ${selected && !data.executionStatus
                    ? `ring-2 ring-offset-2 ring-${nodeConfig.color}-400 border-${nodeConfig.color}-400`
                    : (!data.executionStatus ? 'border-slate-200 hover:border-blue-300 hover:shadow-md' : '')
                }
            `}
        >
            {/* Inputs - Not for START */}
            {data.type !== 'START' && (
                <>
                    <Handle
                        type="target"
                        position={Position.Top}
                        id="top"
                        className={`
                            w-3 h-3 bg-white border-2 border-slate-300 
                            group-hover:border-${nodeConfig.color}-500 group-hover:bg-${nodeConfig.color}-50
                            transition-colors
                        `}
                    />
                    <Handle
                        type="target"
                        position={Position.Left}
                        id="left"
                        style={{ top: '30%' }}
                        className={`
                            w-3 h-3 bg-white border-2 border-slate-300 
                            group-hover:border-${nodeConfig.color}-500 group-hover:bg-${nodeConfig.color}-50
                            transition-colors
                        `}
                    />
                    <Handle
                        type="target"
                        position={Position.Right}
                        id="right"
                        style={{ top: '30%' }}
                        className={`
                            w-3 h-3 bg-white border-2 border-slate-300 
                            group-hover:border-${nodeConfig.color}-500 group-hover:bg-${nodeConfig.color}-50
                            transition-colors
                        `}
                    />
                </>
            )}

            {/* Header */}
            <div className={`
                px-4 py-3 rounded-t-xl flex items-center justify-between
                bg-gradient-to-r ${nodeConfig.backgroundColor} bg-opacity-10
                border-b border-slate-100
            `}>
                <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm text-white shadow-sm">
                        <Icon className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-white tracking-wide shadow-black/10 drop-shadow-sm">
                            {data.label}
                        </div>
                        <div className="text-[10px] text-white/80 font-medium">
                            {data.type}
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {selected && (
                        <button
                            onClick={handleDelete}
                            className="p-1.5 text-white/70 hover:text-white hover:bg-white/20 rounded-md transition-colors"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Body */}
            <div className="p-3 bg-white rounded-b-xl">
                {/* Config Preview */}
                <div
                    onClick={handleEdit}
                    className="
                        p-2.5 rounded-lg bg-slate-50 border border-slate-100 
                        hover:bg-blue-50/50 hover:border-blue-200 cursor-pointer transition-colors
                        group/body
                    "
                >
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                            Configuration
                        </span>
                        <Settings2 className="w-3 h-3 text-slate-300 group-hover/body:text-blue-400" />
                    </div>
                    <div className="text-xs text-slate-600 font-mono truncate">
                        {getConfigPreview()}
                    </div>
                </div>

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
                                className="text-[10px] text-slate-400 hover:text-blue-500 flex items-center gap-1 transition-colors"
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
                            <span className="text-[10px] text-slate-400 font-mono">OUTPUT</span>
                            <span className="text-[10px] text-slate-500">
                                {data.executionResult.startTime ? new Date(data.executionResult.startTime).toLocaleTimeString() : ''}
                            </span>
                        </div>
                        <pre className="text-[10px] text-green-400 font-mono whitespace-pre-wrap max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
                            {data.executionResult.error
                                ? <span className="text-red-400">{data.executionResult.error}</span>
                                : (typeof data.executionResult.output === 'object'
                                    ? JSON.stringify(data.executionResult.output, null, 2)
                                    : String(data.executionResult.output || 'No output'))
                            }
                        </pre>
                    </div>
                )}
            </div>

            {/* Outputs - Not for END */}
            {data.type !== 'END' && (
                <>
                    <Handle
                        type="source"
                        position={Position.Bottom}
                        id="bottom"
                        className={`
                            w-3 h-3 bg-white border-2 border-slate-300 
                            group-hover:border-${nodeConfig.color}-500 group-hover:bg-${nodeConfig.color}-50
                            transition-colors
                        `}
                    />
                    <Handle
                        type="source"
                        position={Position.Left}
                        id="left-source"
                        style={{ top: '70%' }}
                        className={`
                            w-3 h-3 bg-white border-2 border-slate-300 
                            group-hover:border-${nodeConfig.color}-500 group-hover:bg-${nodeConfig.color}-50
                            transition-colors
                        `}
                    />
                    <Handle
                        type="source"
                        position={Position.Right}
                        id="right-source"
                        style={{ top: '70%' }}
                        className={`
                            w-3 h-3 bg-white border-2 border-slate-300 
                            group-hover:border-${nodeConfig.color}-500 group-hover:bg-${nodeConfig.color}-50
                            transition-colors
                        `}
                    />
                </>
            )}
        </div>
    );
};
