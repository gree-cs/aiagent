import React, { useState } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { CheckCircle, Clock, XCircle, MoreHorizontal, Settings2, Trash2 } from 'lucide-react';
import { getNodeTypeConfig } from '@/lib/nodeTypes';
import { api } from '@/lib/api';

interface ApprovalNodeData {
    label: string;
    type: 'APPROVAL';
    config: {
        message?: string;
        approver?: string;
    };
    executionStatus?: 'pending' | 'running' | 'completed' | 'failed' | 'skipped' | 'waiting_for_approval';
    executionResult?: {
        status: string;
        output?: any;
        error?: string;
    };
    sourceStepId?: string; // Backend UUID
    onEdit?: (nodeId: string) => void;
    onDelete?: (nodeId: string) => void;
}

export const ApprovalNode: React.FC<NodeProps<ApprovalNodeData>> = ({ id, data, selected }) => {
    const [showResult, setShowResult] = useState(false);
    const [processing, setProcessing] = useState(false);

    const nodeConfig = getNodeTypeConfig('APPROVAL');

    const handleEdit = () => {
        data.onEdit?.(id);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        data.onDelete?.(id);
    };

    const handleAction = async (action: 'APPROVE' | 'REJECT') => {
        if (!data.sourceStepId) {
            alert("Cannot perform action: Step ID missing. Is the workflow saved?");
            return;
        }

        // We need executionId. It's not directly in node data, but usually available in context or parent.
        // However, for now, we assume the user is on the execution page where this node is rendered.
        // Wait, React Flow nodes are isolated.
        // We need to pass executionId to the node data if we want to call API directly.
        // OR, we can trigger an event that the parent handles.
        // But StandardNode doesn't have executionId.

        // Actually, the "Waiting for Approval" UI might be better placed in an Overlay or the Node itself if we have the ID.
        // Let's assume we can get executionId from URL or context if we were using a proper context provider.
        // But here, let's try to find it from the URL since we are in Next.js

        const pathParts = window.location.pathname.split('/');
        // URL: /workflows/{id} -> This is editor.
        // URL: /workflows/{id}/executions/{execId} -> This is execution view (if it exists).
        // But currently execution is shown in the Editor via WebSocket.
        // The Editor component has `executionId` in state but doesn't pass it to nodes.

        // CRITICAL: We need to pass `executionId` to node data during execution!
        // I will update WorkflowCanvas to pass `executionId` to node data.

        const executionId = (data as any).executionId;
        if (!executionId) {
            alert("Execution ID not found. Cannot submit approval.");
            return;
        }

        setProcessing(true);
        try {
            await api.post(`/api/executions/${executionId}/approval/${data.sourceStepId}`, {
                action,
                data: {}
            });
            // Status update will come via WebSocket
        } catch (error) {
            console.error("Failed to submit approval", error);
            alert("Failed to submit approval");
        } finally {
            setProcessing(false);
        }
    };

    const getStatusColor = (status?: string) => {
        switch (status) {
            case 'running': return 'text-blue-500 animate-pulse';
            case 'completed': return 'text-green-500';
            case 'failed': return 'text-red-500';
            case 'skipped': return 'text-slate-400';
            case 'waiting_for_approval': return 'text-orange-500 animate-pulse';
            default: return 'text-slate-300';
        }
    };

    return (
        <div
            className={`
                group relative min-w-[240px] max-w-[300px]
                bg-white rounded-xl shadow-sm border transition-all duration-200
                ${data.executionStatus === 'waiting_for_approval' ? 'ring-2 ring-orange-500 border-orange-500 shadow-lg shadow-orange-500/20' : ''}
                ${data.executionStatus === 'completed' ? 'ring-2 ring-green-500 border-green-500' : ''}
                ${selected ? 'ring-2 ring-offset-2 ring-rose-400 border-rose-400' : 'border-slate-200 hover:border-rose-300'}
            `}
        >
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-white border-2 border-slate-300" />

            {/* Header */}
            <div className="px-4 py-3 rounded-t-xl flex items-center justify-between bg-gradient-to-r from-rose-600 to-rose-700 bg-opacity-10 border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm text-white shadow-sm">
                        <CheckCircle className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-white tracking-wide">
                            {data.label}
                        </div>
                        <div className="text-[10px] text-white/80 font-medium">
                            APPROVAL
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
                <div onClick={handleEdit} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 cursor-pointer hover:bg-rose-50/50 transition-colors mb-3">
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase">Message</span>
                        <Settings2 className="w-3 h-3 text-slate-300" />
                    </div>
                    <div className="text-xs text-slate-600 font-medium">
                        {data.config?.message || "No message configured"}
                    </div>
                </div>

                {/* Approval Actions */}
                {data.executionStatus === 'waiting_for_approval' && (
                    <div className="flex gap-2 mb-3 animate-in fade-in zoom-in duration-300">
                        <button
                            onClick={() => handleAction('APPROVE')}
                            disabled={processing}
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-2 rounded-md shadow-sm transition-colors disabled:opacity-50"
                        >
                            {processing ? '...' : 'Approve'}
                        </button>
                        <button
                            onClick={() => handleAction('REJECT')}
                            disabled={processing}
                            className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-2 rounded-md shadow-sm transition-colors disabled:opacity-50"
                        >
                            {processing ? '...' : 'Reject'}
                        </button>
                    </div>
                )}

                {/* Status Bar */}
                {data.executionStatus && (
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div className={`flex items-center gap-1.5 text-xs font-medium ${getStatusColor(data.executionStatus)}`}>
                            {data.executionStatus === 'waiting_for_approval' ? <Clock className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                            <span className="capitalize">{data.executionStatus.replace(/_/g, ' ')}</span>
                        </div>
                    </div>
                )}
            </div>

            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-white border-2 border-slate-300" />
        </div>
    );
};
