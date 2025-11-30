import React, { useState, useEffect } from 'react';
import { X, Clock, CheckCircle, XCircle, Loader2, FileText, ChevronRight, ChevronDown } from 'lucide-react';
import { api } from '@/lib/api';
import { WorkflowExecution } from '@/types/workflow';

interface ExecutionHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    workflowId: string;
    onReplay?: (executionId: string) => void;
}

export default function ExecutionHistoryModal({ isOpen, onClose, workflowId, onReplay }: ExecutionHistoryModalProps) {
    if (!isOpen) return null;

    const [executions, setExecutions] = useState<WorkflowExecution[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedExecutionId, setSelectedExecutionId] = useState<string | null>(null);
    const [stepExecutions, setStepExecutions] = useState<any[]>([]);
    const [loadingSteps, setLoadingSteps] = useState(false);

    useEffect(() => {
        if (isOpen && workflowId) {
            loadHistory();
        }
    }, [isOpen, workflowId]);

    const loadHistory = async () => {
        setLoading(true);
        try {
            const data = await api.get(`/api/workflows/${workflowId}/history`);
            setExecutions(data);
        } catch (error) {
            console.error("Failed to load history", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedExecutionId) {
            loadStepExecutions(selectedExecutionId);
        } else {
            setStepExecutions([]);
        }
    }, [selectedExecutionId]);

    const selectedExecution = executions.find(e => e.id === selectedExecutionId);

    const loadStepExecutions = async (executionId: string) => {
        setLoadingSteps(true);
        try {
            const data = await api.get(`/api/executions/${executionId}/steps`);
            setStepExecutions(data);
        } catch (error) {
            console.error("Failed to load step executions", error);
        } finally {
            setLoadingSteps(false);
        }
    };

    const formatDuration = (start: string, end?: string) => {
        if (!end) return '-';
        const startTime = new Date(start).getTime();
        const endTime = new Date(end).getTime();
        const diff = endTime - startTime;
        return `${(diff / 1000).toFixed(2)}s`;
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleString();
    };

    const formatCost = (cost?: number) => {
        if (cost === undefined || cost === null) return '-';
        return `$${cost.toFixed(6)}`;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-[1000px] h-[85vh] flex flex-col animate-in zoom-in-95 duration-200 overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">Execution History</h2>
                            <p className="text-xs text-slate-500">View past runs, logs, and costs</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 flex overflow-hidden">
                    {/* List */}
                    <div className="w-1/3 border-r border-slate-200 overflow-y-auto bg-slate-50/50">
                        {loading ? (
                            <div className="flex justify-center items-center h-40">
                                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                            </div>
                        ) : executions.length === 0 ? (
                            <div className="p-8 text-center text-slate-400">
                                <Clock className="w-10 h-10 mx-auto mb-2 opacity-50" />
                                <p>No executions found</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {executions.map((exec) => (
                                    <button
                                        key={exec.id}
                                        onClick={() => setSelectedExecutionId(exec.id)}
                                        className={`w-full text-left p-4 hover:bg-white transition-colors flex items-center gap-3 border-l-4 ${selectedExecutionId === exec.id
                                            ? 'bg-white border-blue-500 shadow-sm'
                                            : 'border-transparent'
                                            }`}
                                    >
                                        <div className={`shrink-0 ${exec.status === 'SUCCESS' ? 'text-green-500' :
                                            exec.status === 'FAILED' ? 'text-red-500' : 'text-blue-500'
                                            }`}>
                                            {exec.status === 'SUCCESS' ? <CheckCircle size={18} /> :
                                                exec.status === 'FAILED' ? <XCircle size={18} /> : <Loader2 size={18} className="animate-spin" />}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex justify-between items-baseline mb-1">
                                                <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${exec.status === 'SUCCESS' ? 'bg-green-100 text-green-700' :
                                                    exec.status === 'FAILED' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {exec.status}
                                                </span>
                                                <span className="text-xs text-slate-400 font-mono">
                                                    {formatDuration(exec.startTime, exec.endTime)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 truncate font-mono">{exec.id.substring(0, 8)}...</p>
                                            <div className="flex justify-between items-center mt-1">
                                                <p className="text-[10px] text-slate-400">{formatDate(exec.startTime)}</p>
                                                {(exec as any).totalCost > 0 && (
                                                    <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-1 rounded">
                                                        {formatCost((exec as any).totalCost)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <ChevronRight size={16} className={`text-slate-300 ${selectedExecutionId === exec.id ? 'text-blue-400' : ''}`} />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 overflow-y-auto bg-white p-6">
                        {selectedExecution ? (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800 mb-1">Execution Details</h3>
                                        <p className="text-sm text-slate-500 font-mono select-all">{selectedExecution.id}</p>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-sm font-bold ${selectedExecution.status === 'SUCCESS' ? 'text-green-600' :
                                            selectedExecution.status === 'FAILED' ? 'text-red-600' : 'text-blue-600'
                                            }`}>
                                            {selectedExecution.status}
                                        </div>
                                        <div className="text-xs text-slate-400 mt-1">
                                            {formatDuration(selectedExecution.startTime, selectedExecution.endTime)}
                                        </div>
                                    </div>
                                </div>

                                {/* Cost Summary */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <div className="text-xs text-slate-500 mb-1">Total Tokens</div>
                                        <div className="text-lg font-mono font-semibold text-slate-700">
                                            {(selectedExecution as any).totalTokens || 0}
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <div className="text-xs text-slate-500 mb-1">Total Cost</div>
                                        <div className="text-lg font-mono font-semibold text-green-600">
                                            {formatCost((selectedExecution as any).totalCost)}
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-end">
                                        <button
                                            onClick={() => {
                                                if (onReplay && selectedExecutionId) {
                                                    onReplay(selectedExecutionId);
                                                    onClose();
                                                }
                                            }}
                                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm"
                                        >
                                            <Clock className="w-4 h-4" />
                                            Visual Replay
                                        </button>
                                    </div>
                                </div>

                                {/* Step Breakdown */}
                                <div>
                                    <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                                        <FileText size={16} />
                                        Step Breakdown
                                    </h4>
                                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                                        <table className="w-full text-sm text-left">
                                            <thead className="bg-slate-50 text-slate-500 font-medium">
                                                <tr>
                                                    <th className="px-4 py-2">Step ID</th>
                                                    <th className="px-4 py-2">Type</th>
                                                    <th className="px-4 py-2">Status</th>
                                                    <th className="px-4 py-2 text-right">Tokens</th>
                                                    <th className="px-4 py-2 text-right">Cost</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {loadingSteps ? (
                                                    <tr>
                                                        <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                                                            <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                                                        </td>
                                                    </tr>
                                                ) : stepExecutions.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={5} className="px-4 py-4 text-center text-slate-400">
                                                            No steps found
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    stepExecutions.map((step) => (
                                                        <tr key={step.id} className="hover:bg-slate-50 transition-colors">
                                                            <td className="px-4 py-2 font-mono text-xs text-slate-600">{step.stepId}</td>
                                                            <td className="px-4 py-2 text-xs">
                                                                <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-medium">
                                                                    {step.stepType}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-2">
                                                                <span className={`text-xs font-medium ${step.status === 'COMPLETED' ? 'text-green-600' :
                                                                    step.status === 'FAILED' ? 'text-red-600' : 'text-slate-500'
                                                                    }`}>
                                                                    {step.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-2 text-right font-mono text-xs text-slate-600">
                                                                {step.totalTokens || '-'}
                                                            </td>
                                                            <td className="px-4 py-2 text-right font-mono text-xs text-slate-600">
                                                                {step.cost ? formatCost(step.cost) : '-'}
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                                        <FileText size={16} />
                                        Execution Log
                                    </h4>
                                    <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto shadow-inner">
                                        <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
                                            {selectedExecution.executionLog || "No logs available."}
                                        </pre>
                                    </div>
                                </div>

                                {selectedExecution.context && (
                                    <div>
                                        <h4 className="text-sm font-semibold text-slate-700 mb-3">Final Context</h4>
                                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 overflow-x-auto">
                                            <pre className="text-xs font-mono text-slate-600 whitespace-pre-wrap">
                                                {JSON.stringify(selectedExecution.context, null, 2)}
                                            </pre>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300">
                                <FileText size={48} className="mb-4 opacity-50" />
                                <p>Select an execution to view details</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
