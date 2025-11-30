"use client";

import { useState, useEffect } from "react";
import { PlayCircle, CheckCircle, XCircle, Clock, ExternalLink } from "lucide-react";
import { WorkflowWebSocket } from "@/lib/workflowWebSocket";

interface Props {
    executionId: string;
    workflowId: string;
    workflowName: string;
}

export default function WorkflowExecutionMessage({ executionId, workflowId, workflowName }: Props) {
    const [status, setStatus] = useState<string>("RUNNING");
    const [currentStep, setCurrentStep] = useState<string>("");
    const [result, setResult] = useState<any>(null);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        const ws = new WorkflowWebSocket();

        ws.connect(executionId, (message: any) => {
            if (message.type === 'STEP_STARTED') {
                setCurrentStep(`Running: ${message.stepType}`);
            } else if (message.type === 'STEP_COMPLETED') {
                setCurrentStep(`Completed: ${message.stepType}`);
            } else if (message.type === 'WORKFLOW_COMPLETED') {
                setStatus('SUCCESS');
                setResult(message.output || {});
            } else if (message.type === 'WORKFLOW_FAILED') {
                setStatus('FAILED');
                setResult({ error: message.error });
            }
        });

        return () => ws.disconnect();
    }, [executionId]);

    const getStatusIcon = () => {
        switch (status) {
            case 'RUNNING':
                return <PlayCircle className="animate-spin text-blue-600" size={20} />;
            case 'SUCCESS':
                return <CheckCircle className="text-emerald-600" size={20} />;
            case 'FAILED':
                return <XCircle className="text-rose-600" size={20} />;
            default:
                return <Clock size={20} className="text-slate-500" />;
        }
    };

    const getStatusColor = () => {
        switch (status) {
            case 'RUNNING':
                return 'border-blue-200 bg-blue-50';
            case 'SUCCESS':
                return 'border-emerald-200 bg-emerald-50';
            case 'FAILED':
                return 'border-rose-200 bg-rose-50';
            default:
                return 'border-slate-200 bg-slate-50';
        }
    };

    return (
        <div className={`p-4 rounded-lg border ${getStatusColor()} transition-all`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    {getStatusIcon()}
                    <span className="font-semibold text-slate-900">🚀 {workflowName}</span>
                </div>
                <span className="text-xs text-slate-500 uppercase">{status}</span>
            </div>

            {/* Current Step */}
            {status === 'RUNNING' && currentStep && (
                <div className="text-sm text-slate-500 mb-2">
                    ⚙️ {currentStep}
                </div>
            )}

            {/* Results */}
            {result && (
                <div className="mt-3">
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="text-sm text-blue-600 hover:text-blue-700 transition-colors font-medium"
                    >
                        {expanded ? '▼' : '▶'} {status === 'SUCCESS' ? 'View Results' : 'View Error'}
                    </button>
                    {expanded && (
                        <div className="mt-2 p-3 bg-slate-100 rounded text-xs font-mono overflow-x-auto text-slate-700 border border-slate-200 shadow-inner">
                            <pre className="whitespace-pre-wrap">
                                {JSON.stringify(result, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            )}

            {/* Link to Monitor */}
            <a
                href={`/workflows/${workflowId}/monitor?executionId=${executionId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600 transition-colors"
            >
                View in Monitor <ExternalLink size={14} />
            </a>
        </div>
    );
}
