'use client';

import React, { useState } from 'react';
import { X, Webhook, Clock, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import cronstrue from 'cronstrue/i18n';

interface CreateTriggerDialogProps {
    workflowId: string;
    onClose: () => void;
    onSuccess: () => void;
}

export const CreateTriggerDialog: React.FC<CreateTriggerDialogProps> = ({
    workflowId,
    onClose,
    onSuccess,
}) => {
    const [triggerType, setTriggerType] = useState<'WEBHOOK' | 'SCHEDULE'>('WEBHOOK');
    const [cronExpression, setCronExpression] = useState('0 0 * * * *'); // 每小时
    const [cronDescription, setCronDescription] = useState('');
    const [cronError, setCronError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const validateCron = (expr: string) => {
        try {
            const desc = cronstrue.toString(expr, { locale: 'zh_CN' });
            setCronDescription(desc);
            setCronError('');
            return true;
        } catch (error) {
            setCronError('无效的 Cron 表达式');
            setCronDescription('');
            return false;
        }
    };

    const handleCronChange = (value: string) => {
        setCronExpression(value);
        validateCron(value);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (triggerType === 'SCHEDULE' && !validateCron(cronExpression)) {
            return;
        }

        setSubmitting(true);
        try {
            const triggerData: any = {
                type: triggerType,
                enabled: true,
            };

            if (triggerType === 'SCHEDULE') {
                triggerData.cronExpression = cronExpression;
            }

            await api.createTrigger(workflowId, triggerData);
            onSuccess();
        } catch (error) {
            console.error('Failed to create trigger:', error);
            alert('创建触发器失败，请重试');
        } finally {
            setSubmitting(false);
        }
    };

    // Preset cron expressions
    const cronPresets = [
        { label: '每分钟', value: '0 * * * * *' },
        { label: '每小时', value: '0 0 * * * *' },
        { label: '每天凌晨2点', value: '0 0 2 * * *' },
        { label: '每周一上午9点', value: '0 0 9 * * 1' },
        { label: '每月1号凌晨', value: '0 0 0 1 * *' },
    ];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-200">
                    <h2 className="text-xl font-semibold text-slate-800">创建触发器</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Trigger Type Selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-3">
                            触发器类型
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setTriggerType('WEBHOOK')}
                                className={`flex items-center gap-3 p-4 border-2 rounded-lg transition-all ${triggerType === 'WEBHOOK'
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-slate-200 hover:border-slate-300'
                                    }`}
                            >
                                <Webhook className={`w-5 h-5 ${triggerType === 'WEBHOOK' ? 'text-blue-600' : 'text-slate-400'}`} />
                                <div className="text-left">
                                    <p className="font-medium text-slate-800">Webhook</p>
                                    <p className="text-xs text-slate-500">通过 HTTP 请求触发</p>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setTriggerType('SCHEDULE')}
                                className={`flex items-center gap-3 p-4 border-2 rounded-lg transition-all ${triggerType === 'SCHEDULE'
                                    ? 'border-purple-500 bg-purple-50'
                                    : 'border-slate-200 hover:border-slate-300'
                                    }`}
                            >
                                <Clock className={`w-5 h-5 ${triggerType === 'SCHEDULE' ? 'text-purple-600' : 'text-slate-400'}`} />
                                <div className="text-left">
                                    <p className="font-medium text-slate-800">定时执行</p>
                                    <p className="text-xs text-slate-500">按计划自动执行</p>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Webhook Info */}
                    {triggerType === 'WEBHOOK' && (
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex gap-2">
                                <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-800">
                                    <p className="font-medium mb-1">创建后将生成唯一的 Webhook URL</p>
                                    <p className="text-blue-700">
                                        您可以使用该 URL 通过 POST 请求触发工作流执行
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Schedule Configuration */}
                    {triggerType === 'SCHEDULE' && (
                        <div className="space-y-4">
                            {/* Cron Expression */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Cron 表达式
                                </label>
                                <input
                                    type="text"
                                    value={cronExpression}
                                    onChange={(e) => handleCronChange(e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg font-mono text-sm ${cronError
                                        ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                        : 'border-slate-300 focus:border-purple-500 focus:ring-purple-200'
                                        } focus:outline-none focus:ring-2`}
                                    placeholder="0 0 * * * *"
                                />
                                {cronError && (
                                    <p className="mt-1 text-sm text-red-600">{cronError}</p>
                                )}
                                {cronDescription && !cronError && (
                                    <p className="mt-1 text-sm text-green-600">✓ {cronDescription}</p>
                                )}
                            </div>

                            {/* Preset Buttons */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    快速选择
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {cronPresets.map((preset) => (
                                        <button
                                            key={preset.value}
                                            type="button"
                                            onClick={() => handleCronChange(preset.value)}
                                            className={`px-3 py-1.5 text-sm rounded-lg border-2 transition-colors ${cronExpression === preset.value
                                                ? 'border-purple-500 bg-purple-50 text-purple-700'
                                                : 'border-slate-200 hover:border-slate-300 text-slate-700'
                                                }`}
                                        >
                                            {preset.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Cron Help */}
                            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                                <p className="font-medium mb-1">Cron 格式说明：</p>
                                <code className="font-mono">秒 分 时 日 月 周</code>
                                <p className="mt-1">示例：<code className="font-mono">0 0 2 * * *</code> = 每天凌晨2点</p>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            取消
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || (triggerType === 'SCHEDULE' && !!cronError)}
                            className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {submitting ? '创建中...' : '创建触发器'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
