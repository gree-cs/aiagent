import React, { useState, useEffect } from 'react';
import { X, BarChart2, TrendingUp, Activity, DollarSign, Clock } from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { api } from '../../lib/api';
import { WorkflowExecutionStatistics } from '../../types/execution';
import { format } from 'date-fns';

interface AnalyticsDashboardProps {
    isOpen: boolean;
    onClose: () => void;
    workflowId: string;
}

export default function AnalyticsDashboard({ isOpen, onClose, workflowId }: AnalyticsDashboardProps) {
    const [stats, setStats] = useState<WorkflowExecutionStatistics | null>(null);
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && workflowId) {
            fetchData();
        }
    }, [isOpen, workflowId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsData, historyData] = await Promise.all([
                api.getWorkflowExecutionStatistics(parseInt(workflowId)), // Assuming ID is numeric for backend, but string in frontend props
                api.getWorkflowExecutions(workflowId)
            ]);
            setStats(statsData);
            setHistory(historyData.reverse()); // Oldest first for charts
        } catch (error) {
            console.error("Failed to fetch analytics data", error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    // Prepare Chart Data
    const durationData = history.map(exec => ({
        date: format(new Date(exec.startTime), 'MM/dd HH:mm'),
        duration: exec.endTime ? (new Date(exec.endTime).getTime() - new Date(exec.startTime).getTime()) / 1000 : 0,
        status: exec.status
    }));

    const costData = history.map(exec => ({
        date: format(new Date(exec.startTime), 'MM/dd HH:mm'),
        cost: exec.totalCost || 0,
        tokens: exec.totalTokens || 0
    }));

    const statusData = [
        { name: 'Success', value: stats?.successfulExecutions || 0, color: '#10b981' },
        { name: 'Failed', value: stats?.failedExecutions || 0, color: '#ef4444' }
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-[1000px] h-[700px] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <div className="flex items-center gap-2">
                        <BarChart2 className="w-5 h-5 text-blue-600" />
                        <h2 className="text-lg font-bold text-gray-800">Workflow Analytics</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                    {loading ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <div className="space-y-6">

                            {/* Key Metrics Cards */}
                            <div className="grid grid-cols-4 gap-4">
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                    <div className="flex items-center gap-2 text-gray-500 mb-2">
                                        <Activity className="w-4 h-4" />
                                        <span className="text-sm font-medium">Total Runs</span>
                                    </div>
                                    <div className="text-2xl font-bold text-gray-800">{stats?.totalExecutions || 0}</div>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                    <div className="flex items-center gap-2 text-gray-500 mb-2">
                                        <TrendingUp className="w-4 h-4" />
                                        <span className="text-sm font-medium">Success Rate</span>
                                    </div>
                                    <div className={`text-2xl font-bold ${((stats?.successRate || 0) * 100) >= 90 ? 'text-green-600' : 'text-yellow-600'}`}>
                                        {((stats?.successRate || 0) * 100).toFixed(1)}%
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                    <div className="flex items-center gap-2 text-gray-500 mb-2">
                                        <Clock className="w-4 h-4" />
                                        <span className="text-sm font-medium">Avg Duration</span>
                                    </div>
                                    <div className="text-2xl font-bold text-gray-800">
                                        {(stats?.averageDurationMillis || 0 / 1000).toFixed(2)}s
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                    <div className="flex items-center gap-2 text-gray-500 mb-2">
                                        <DollarSign className="w-4 h-4" />
                                        <span className="text-sm font-medium">Total Cost</span>
                                    </div>
                                    <div className="text-2xl font-bold text-gray-800">
                                        ${history.reduce((acc, curr) => acc + (curr.totalCost || 0), 0).toFixed(4)}
                                    </div>
                                </div>
                            </div>

                            {/* Charts Row 1 */}
                            <div className="grid grid-cols-3 gap-6">
                                {/* Execution Status Pie Chart */}
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm col-span-1">
                                    <h3 className="text-sm font-bold text-gray-700 mb-4">Execution Status</h3>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={statusData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {statusData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Duration Trend Line Chart */}
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm col-span-2">
                                    <h3 className="text-sm font-bold text-gray-700 mb-4">Execution Duration Trend (seconds)</h3>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={durationData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                                <XAxis dataKey="date" fontSize={12} tick={{ fill: '#6b7280' }} />
                                                <YAxis fontSize={12} tick={{ fill: '#6b7280' }} />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                />
                                                <Line
                                                    type="monotone"
                                                    dataKey="duration"
                                                    stroke="#3b82f6"
                                                    strokeWidth={2}
                                                    dot={{ r: 4, fill: '#3b82f6' }}
                                                    activeDot={{ r: 6 }}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>

                            {/* Charts Row 2 */}
                            <div className="grid grid-cols-2 gap-6">
                                {/* Token Usage Bar Chart */}
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                    <h3 className="text-sm font-bold text-gray-700 mb-4">Token Usage</h3>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={costData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                                <XAxis dataKey="date" fontSize={12} tick={{ fill: '#6b7280' }} />
                                                <YAxis fontSize={12} tick={{ fill: '#6b7280' }} />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                />
                                                <Bar dataKey="tokens" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Cost Trend Area Chart (using Line for simplicity) */}
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                    <h3 className="text-sm font-bold text-gray-700 mb-4">Cost Trend ($)</h3>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={costData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                                <XAxis dataKey="date" fontSize={12} tick={{ fill: '#6b7280' }} />
                                                <YAxis fontSize={12} tick={{ fill: '#6b7280' }} />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                    formatter={(value: number) => [`$${value.toFixed(4)}`, 'Cost']}
                                                />
                                                <Line
                                                    type="monotone"
                                                    dataKey="cost"
                                                    stroke="#f59e0b"
                                                    strokeWidth={2}
                                                    dot={{ r: 4, fill: '#f59e0b' }}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>

                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
