'use client';

import React, { useState, useEffect } from 'react';
import { Webhook, Clock, Plus, Trash2, Copy, CheckCircle2, XCircle, ExternalLink, Power, PowerOff, Calendar } from 'lucide-react';
import { api } from '@/lib/api';
import cronstrue from 'cronstrue/i18n';

interface WorkflowTrigger {
    id: string;
    workflowId: string;
    type: 'WEBHOOK' | 'SCHEDULE';
    enabled: boolean;
    webhookToken?: string;
    cronExpression?: string;
    createdAt: string;
    updatedAt: string;
}

interface WebhookLog {
    id: string;
    triggerId: string;
    payload: string;
    executionId?: string;
    status: 'SUCCESS' | 'ERROR';
    errorMessage?: string;
    timestamp: string;
}

interface TriggerManagerProps {
    workflowId: string;
}

export const TriggerManager: React.FC<TriggerManagerProps> = ({ workflowId }) => {
    const [triggers, setTriggers] = useState<WorkflowTrigger[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [selectedTrigger, setSelectedTrigger] = useState<WorkflowTrigger | null>(null);
    const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
    const [showLogs, setShowLogs] = useState(false);
    const [copiedToken, setCopiedToken] = useState<string | null>(null);

    useEffect(() => {
        loadTriggers();
    }, [workflowId]);

    const loadTriggers = async () => {
        try {
            const data = await api.getTriggers(workflowId);
            setTriggers(data);
        } catch (error) {
            console.error('Failed to load triggers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleEnabled = async (trigger: WorkflowTrigger) => {
        try {
            await api.updateTrigger(trigger.id, { ...trigger, enabled: !trigger.enabled });
            loadTriggers();
        } catch (error) {
            console.error('Failed to toggle trigger:', error);
        }
    };

    const handleDelete = async (triggerId: string) => {
        if (!confirm('确定要删除此触发器吗？')) return;
        try {
            await api.deleteTrigger(triggerId);
            loadTriggers();
        } catch (error) {
            console.error('Failed to delete trigger:', error);
        }
    };

    const handleCopyWebhookUrl = (token: string) => {
        const url = `${window.location.origin}/api/webhooks/${token}`;
        navigator.clipboard.writeText(url);
        setCopiedToken(token);
        setTimeout(() => setCopiedToken(null), 2000);
    };

    const handleShowLogs = async (trigger: WorkflowTrigger) => {
        setSelectedTrigger(trigger);
        setShowLogs(true);
        try {
            const data = await api.getWebhookLogs(trigger.id);
            setWebhookLogs(data.content || []);
        } catch (error) {
            console.error('Failed to load webhook logs:', error);
        }
    };

    const getCronDescription = (cronExpr: string): string => {
        try {
            return cronstrue.toString(cronExpr, { locale: 'zh_CN' });
        } catch {
            return cronExpr;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-slate-50">
            {/* Header */}
            <div className="p-4 bg-white border-b border-slate-200">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800">工作流触发器</h3>
                        <p className="text-sm text-slate-500">配置 Webhook 和定时触发</p>
                    </div>
                    <button
                        onClick={() => setShowCreateDialog(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        <span>添加触发器</span>
                    </button>
                </div>
            </div>

            {/* Trigger List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {triggers.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
                            <Webhook className="w-8 h-8 text-slate-400" />
                        </div>
                        <p className="text-slate-500">暂无触发器</p>
                        <p className="text-sm text-slate-400 mt-1">点击"添加触发器"创建第一个触发器</p>
                    </div>
                ) : (
                    triggers.map((trigger) => (
                        <div
                            key={trigger.id}
                            className={`bg-white rounded-xl border-2 p-4 transition-all ${trigger.enabled
                                ? 'border-blue-200 shadow-sm'
                                : 'border-slate-200 opacity-60'
                                }`}
                        >
                            {/* Trigger Header */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${trigger.type === 'WEBHOOK'
                                        ? 'bg-blue-100 text-blue-600'
                                        : 'bg-purple-100 text-purple-600'
                                        }`}>
                                        {trigger.type === 'WEBHOOK' ? (
                                            <Webhook className="w-5 h-5" />
                                        ) : (
                                            <Clock className="w-5 h-5" />
                                        )}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-semibold text-slate-800">
                                                {trigger.type === 'WEBHOOK' ? 'Webhook 触发器' : '定时触发器'}
                                            </h4>
                                            {trigger.enabled ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                                                    <Power className="w-3 h-3" />
                                                    已启用
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-500 text-xs font-medium rounded">
                                                    <PowerOff className="w-3 h-3" />
                                                    已禁用
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            创建于 {new Date(trigger.createdAt).toLocaleString('zh-CN')}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleToggleEnabled(trigger)}
                                        className={`p-2 rounded-lg transition-colors ${trigger.enabled
                                            ? 'hover:bg-slate-100 text-slate-600'
                                            : 'hover:bg-green-50 text-green-600'
                                            }`}
                                        title={trigger.enabled ? '禁用触发器' : '启用触发器'}
                                    >
                                        {trigger.enabled ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                                    </button>
                                    <button
                                        onClick={() => handleDelete(trigger.id)}
                                        className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                                        title="删除触发器"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Webhook Details */}
                            {trigger.type === 'WEBHOOK' && trigger.webhookToken && (
                                <div className="space-y-2">
                                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs font-medium text-slate-600">Webhook URL</span>
                                            <button
                                                onClick={() => handleCopyWebhookUrl(trigger.webhookToken!)}
                                                className="flex items-center gap-1 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                            >
                                                {copiedToken === trigger.webhookToken ? (
                                                    <>
                                                        <CheckCircle2 className="w-3 h-3" />
                                                        已复制
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-3 h-3" />
                                                        复制
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                        <code className="text-xs text-slate-700 break-all font-mono">
                                            {`${window.location.origin}/api/webhooks/${trigger.webhookToken}`}
                                        </code>
                                    </div>
                                    <button
                                        onClick={() => handleShowLogs(trigger)}
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors w-full justify-center"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                        查看调用日志
                                    </button>
                                </div>
                            )}

                            {/* Schedule Details */}
                            {trigger.type === 'SCHEDULE' && trigger.cronExpression && (
                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <div className="flex items-start gap-2">
                                        <Calendar className="w-4 h-4 text-purple-600 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-slate-700">
                                                {getCronDescription(trigger.cronExpression)}
                                            </p>
                                            <code className="text-xs text-slate-500 font-mono mt-1 block">
                                                {trigger.cronExpression}
                                            </code>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Create Dialog */}
            {showCreateDialog && (
                <CreateTriggerDialog
                    workflowId={workflowId}
                    onClose={() => setShowCreateDialog(false)}
                    onSuccess={() => {
                        setShowCreateDialog(false);
                        loadTriggers();
                    }}
                />
            )}

            {/* Webhook Logs Panel */}
            {showLogs && selectedTrigger && (
                <WebhookLogsPanel
                    trigger={selectedTrigger}
                    logs={webhookLogs}
                    onClose={() => {
                        setShowLogs(false);
                        setSelectedTrigger(null);
                    }}
                />
            )}
        </div>
    );
};

// Placeholder components - will be implemented next
const CreateTriggerDialog: React.FC<any> = () => null;
const WebhookLogsPanel: React.FC<any> = () => null;
