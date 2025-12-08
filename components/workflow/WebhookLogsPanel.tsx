'use client';

import React from 'react';
import { X, CheckCircle2, XCircle, Clock, FileJson } from 'lucide-react';

interface WebhookLog {
    id: string;
    triggerId: string;
    payload: string;
    executionId?: string;
    status: 'SUCCESS' | 'ERROR';
    errorMessage?: string;
    timestamp: string;
}

interface WorkflowTrigger {
    id: string;
    workflowId: string;
    type: 'WEBHOOK' | 'SCHEDULE';
    enabled: boolean;
    webhookToken?: string;
}

interface WebhookLogsPanelProps {
    trigger: WorkflowTrigger;
    logs: WebhookLog[];
    onClose: () => void;
}

export const WebhookLogsPanel: React.FC<WebhookLogsPanelProps> = ({ trigger, logs, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-200">
                    <div>
                        <h2 className="text-xl font-semibold text-slate-800">Webhook 调用日志</h2>
                        <p className="text-sm text-slate-500 mt-1">触发器 ID: {trigger.id}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                {/* Logs List */}
                <div className="flex-1 overflow-y-auto p-6">
                    {logs.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
                                <FileJson className="w-8 h-8 text-slate-400" />
                            </div>
                            <p className="text-slate-500">暂无调用记录</p>
                            <p className="text-sm text-slate-400 mt-1">Webhook 被调用后，日志将显示在这里</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {logs.map((log) => (
                                <div
                                    key={log.id}
                                    className={`border-2 rounded-xl p-4 ${log.status === 'SUCCESS'
                                        ? 'border-green-200 bg-green-50'
                                        : 'border-red-200 bg-red-50'
                                        }`}
                                >
                                    {/* Log Header */}
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            {log.status === 'SUCCESS' ? (
                                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                                            ) : (
                                                <XCircle className="w-5 h-5 text-red-600" />
                                            )}
                                            <span className={`font-semibold ${log.status === 'SUCCESS' ? 'text-green-700' : 'text-red-700'
                                                }`}>
                                                {log.status === 'SUCCESS' ? '执行成功' : '执行失败'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                            <Clock className="w-3.5 h-3.5" />
                                            {new Date(log.timestamp).toLocaleString('zh-CN')}
                                        </div>
                                    </div>

                                    {/* Execution ID */}
                                    {log.executionId && (
                                        <div className="mb-2">
                                            <span className="text-xs font-medium text-slate-600">执行ID: </span>
                                            <code className="text-xs text-slate-700 font-mono bg-white px-2 py-1 rounded border border-slate-200">
                                                {log.executionId}
                                            </code>
                                        </div>
                                    )}

                                    {/* Error Message */}
                                    {log.errorMessage && (
                                        <div className="mb-3 p-3 bg-red-100 border border-red-200 rounded-lg">
                                            <p className="text-xs font-medium text-red-700 mb-1">错误信息：</p>
                                            <p className="text-sm text-red-600">{log.errorMessage}</p>
                                        </div>
                                    )}

                                    {/* Payload */}
                                    <div>
                                        <p className="text-xs font-medium text-slate-600 mb-2">请求 Payload：</p>
                                        <pre className="text-xs bg-slate-900 text-green-400 p-3 rounded-lg overflow-x-auto font-mono">
                                            {formatJson(log.payload)}
                                        </pre>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-slate-200 bg-slate-50">
                    <button
                        onClick={onClose}
                        className="w-full px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                    >
                        关闭
                    </button>
                </div>
            </div>
        </div>
    );
};

// Helper function to format JSON
function formatJson(jsonString: string): string {
    try {
        const obj = JSON.parse(jsonString);
        return JSON.stringify(obj, null, 2);
    } catch {
        return jsonString;
    }
}
