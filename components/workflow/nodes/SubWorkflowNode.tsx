import React, { useState, useEffect } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Workflow, PlayCircle, Settings2, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { getNodeTypeConfig } from '@/lib/nodeTypes';
import { api } from '@/lib/api';

interface SubWorkflowNodeData {
    label: string;
    type: 'SUB_WORKFLOW';
    config: {
        workflowId?: string;
        inputMappings?: Record<string, string>; // SubVar -> ParentExpression
        outputMappings?: Record<string, string>; // ParentVar -> SubVar
    };
    executionStatus?: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
    executionResult?: {
        status: string;
        output?: any;
        error?: string;
    };
    onEdit?: (nodeId: string) => void;
    onDelete?: (nodeId: string) => void;
}

export const SubWorkflowNode: React.FC<NodeProps<SubWorkflowNodeData>> = ({ id, data, selected }) => {
    const [workflowName, setWorkflowName] = useState<string>('Select Workflow...');

    useEffect(() => {
        if (data.config?.workflowId) {
            // Fetch workflow name
            api.get(`/api/workflows/${data.config.workflowId}`)
                .then(wf => setWorkflowName(wf.name))
                .catch(() => setWorkflowName('Unknown Workflow'));
        } else {
            setWorkflowName('Select Workflow...');
        }
    }, [data.config?.workflowId]);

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

    return (
        <div
            className={`
                group relative min-w-[240px] max-w-[300px]
                bg-white rounded-xl shadow-sm border transition-all duration-200
                ${data.executionStatus === 'running' ? 'ring-2 ring-blue-500 border-blue-500 shadow-lg shadow-blue-500/20' : ''}
                ${data.executionStatus === 'completed' ? 'ring-2 ring-green-500 border-green-500' : ''}
                ${data.executionStatus === 'failed' ? 'ring-2 ring-red-500 border-red-500' : ''}
                ${selected ? 'ring-2 ring-offset-2 ring-indigo-400 border-indigo-400' : 'border-slate-200 hover:border-indigo-300'}
            `}
        >
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-white border-2 border-slate-300" />

            {/* Header */}
            <div className="px-4 py-3 rounded-t-xl flex items-center justify-between bg-gradient-to-r from-indigo-600 to-indigo-700 bg-opacity-10 border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm text-white shadow-sm">
                        <Workflow className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-white tracking-wide">
                            {data.label}
                        </div>
                        <div className="text-[10px] text-white/80 font-medium">
                            SUB-WORKFLOW
                        </div>
                    </div>
                </div>
                {selected && (
                    <button onClick={handleDelete} className="p-1.5 text-white/70 hover:text-white hover:bg-white/20 rounded-md">
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>

            {/* Body */}
            <div className="p-3 bg-white rounded-b-xl">
                <div onClick={handleEdit} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 cursor-pointer hover:bg-indigo-50/50 transition-colors mb-3">
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase">Target Workflow</span>
                        <Settings2 className="w-3 h-3 text-slate-300" />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                        <PlayCircle className="w-3.5 h-3.5 text-indigo-500" />
                        <span className="truncate">{workflowName}</span>
                    </div>
                </div>

                {/* Status Bar */}
                {data.executionStatus && (
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div className={`flex items-center gap-1.5 text-xs font-medium ${getStatusColor(data.executionStatus)}`}>
                            {data.executionStatus === 'failed' ? <AlertCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                            <span className="capitalize">{data.executionStatus}</span>
                        </div>
                    </div>
                )}
            </div>

            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-white border-2 border-slate-300" />
        </div>
    );
};
