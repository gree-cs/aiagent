import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Clock, CheckCircle2, XCircle, AlertCircle, RefreshCw, PlayCircle } from 'lucide-react';

interface Execution {
    id: string;
    status: 'SUCCESS' | 'FAILED' | 'RUNNING' | 'WAITING_FOR_APPROVAL';
    startTime: string;
    endTime?: string;
    executionLog?: string;
}

interface ExecutionHistoryPanelProps {
    workflowId: string;
    onClose: () => void;
    onReplay: (executionId: string) => void;
    onResume: (executionId: string) => void;
}

export default function ExecutionHistoryPanel({ workflowId, onClose, onReplay, onResume }: ExecutionHistoryPanelProps) {
    const [executions, setExecutions] = useState<Execution[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const data = await api.getWorkflowExecutions(workflowId);
            setExecutions(data);
        } catch (error) {
            console.error("Failed to fetch history", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (workflowId) {
            fetchHistory();
        }
    }, [workflowId]);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'SUCCESS': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
            case 'FAILED': return <XCircle className="w-4 h-4 text-red-500" />;
            case 'RUNNING': return <Clock className="w-4 h-4 text-blue-500 animate-spin" />;
            case 'WAITING_FOR_APPROVAL': return <Clock className="w-4 h-4 text-orange-500 animate-pulse" />;
            default: return <AlertCircle className="w-4 h-4 text-slate-400" />;
        }
    };

    const formatDuration = (start: string, end?: string) => {
        if (!end) return 'Running...';
        const duration = new Date(end).getTime() - new Date(start).getTime();
        return `${(duration / 1000).toFixed(2)}s`;
    };

    return (
        <div className="fixed right-0 top-14 bottom-0 w-80 bg-white border-l border-slate-200 shadow-xl z-50 flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Execution History
                </h3>
                <div className="flex items-center gap-2">
                    <button
                        onClick={fetchHistory}
                        className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors text-slate-500"
                        title="Refresh"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                        onClick={onClose}
                        className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors text-slate-500"
                    >
                        <XCircle className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {executions.length === 0 && !loading && (
                    <div className="text-center text-slate-500 py-8 text-sm">
                        No executions found.
                    </div>
                )}

                {executions.map((exec) => (
                    <div key={exec.id} className="p-3 bg-white border border-slate-200 rounded-lg hover:border-blue-300 transition-colors shadow-sm group">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                {getStatusIcon(exec.status)}
                                <span className={`text-sm font-medium ${exec.status === 'SUCCESS' ? 'text-green-700' :
                                    exec.status === 'FAILED' ? 'text-red-700' : 'text-blue-700'
                                    }`}>
                                    {exec.status}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-400 font-mono">
                                    {formatDuration(exec.startTime, exec.endTime)}
                                </span>
                                <button
                                    onClick={() => onReplay(exec.id)}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-blue-50 text-blue-600 rounded transition-all"
                                    title="Replay this execution"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                                    </svg>
                                </button>
                                {(exec.status === 'RUNNING' || exec.status === 'WAITING_FOR_APPROVAL') && (
                                    <button
                                        onClick={() => onResume(exec.id)}
                                        className="p-1 hover:bg-green-50 text-green-600 rounded transition-all"
                                        title="Resume/Connect to this execution"
                                    >
                                        <PlayCircle className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="text-xs text-slate-500 flex justify-between">
                            <span>{new Date(exec.startTime).toLocaleString()}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
