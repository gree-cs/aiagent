"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { ExecutionLog, ExecutionStatus, WorkflowExecutionStatistics } from "@/types/execution";
import SockJS from "sockjs-client";
import { Stomp, CompatClient } from "@stomp/stompjs";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const WS_URL = `${API_BASE_URL}/ws`;

const WorkflowMonitorPage: React.FC = () => {
    const params = useParams();
    const workflowExecutionId = params.id ? parseInt(params.id as string, 10) : undefined;

    const [logs, setLogs] = useState<ExecutionLog[]>([]);
    const [statistics, setStatistics] = useState<WorkflowExecutionStatistics | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const stompClient = useRef<CompatClient | null>(null);
    const logsEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (workflowExecutionId === undefined) {
            setError("Workflow Execution ID is missing.");
            setLoading(false);
            return;
        }

        fetchData();
        connectWebSocket();

        return () => {
            if (stompClient.current && stompClient.current.connected) {
                stompClient.current.deactivate();
            }
        };
    }, [workflowExecutionId]);

    const fetchData = async () => {
        if (workflowExecutionId === undefined) return;
        try {
            setLoading(true);
            const [fetchedLogs, fetchedStats] = await Promise.all([
                api.getExecutionLogs(workflowExecutionId),
                api.getWorkflowExecutionStatistics(workflowExecutionId),
            ]);
            setLogs(fetchedLogs);
            setStatistics(fetchedStats);
        } catch (err: any) {
            setError(err.message || "Failed to fetch monitoring data.");
        } finally {
            setLoading(false);
        }
    };

    const connectWebSocket = () => {
        if (workflowExecutionId === undefined) return;

        const socket = new SockJS(WS_URL);
        stompClient.current = Stomp.over(socket);

        stompClient.current.connect({}, () => {
            stompClient.current?.subscribe(
                `/topic/workflow.execution.${workflowExecutionId}.logs`,
                (message) => {
                    const newLog: ExecutionLog = JSON.parse(message.body);
                    setLogs((prevLogs) => [...prevLogs, newLog]);
                    // Optionally update statistics in real-time as well
                    // For simplicity, we'll refetch stats periodically or on demand
                }
            );
            console.log("Connected to WebSocket for workflow execution:", workflowExecutionId);
        }, (err: any) => {
            console.error("WebSocket connection error:", err);
            setError("WebSocket connection failed. Real-time updates may not be available.");
        });
    };

    useEffect(() => {
        // Scroll to bottom of logs when new log arrives
        if (logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [logs]);

    const getStatusColor = (status: ExecutionStatus) => {
        switch (status) {
            case ExecutionStatus.COMPLETED:
                return "text-green-500";
            case ExecutionStatus.FAILED:
                return "text-red-500";
            case ExecutionStatus.STARTED:
                return "text-blue-400";
            case ExecutionStatus.PENDING:
                return "text-yellow-500";
            case ExecutionStatus.SKIPPED:
                return "text-gray-500";
            case ExecutionStatus.CANCELLED:
                return "text-purple-500";
            default:
                return "text-gray-300";
        }
    };

    if (loading) {
        return <div className="p-8 text-center">Loading workflow execution data...</div>;
    }

    if (error) {
        return <div className="p-8 text-center text-red-500">Error: {error}</div>;
    }

    if (!workflowExecutionId) {
        return <div className="p-8 text-center text-red-500">Invalid Workflow Execution ID.</div>;
    }

    return (
        <div className="container mx-auto p-8 animate-fade-in">
            <h1 className="text-4xl font-bold mb-8 text-gradient">
                Workflow Execution Monitor - #{workflowExecutionId}
            </h1>

            {statistics && (
                <div className="glass-panel p-6 rounded-lg shadow-xl mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <h2 className="text-xl font-semibold text-primary mb-2">Statistics</h2>
                        <p>Total Executions: {statistics.totalExecutions}</p>
                        <p>Successful: {statistics.successfulExecutions}</p>
                        <p>Failed: {statistics.failedExecutions}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-primary mb-2">Durations (ms)</h2>
                        <p>Avg: {statistics.averageDurationMillis?.toFixed(2)}</p>
                        <p>Min: {statistics.minDurationMillis}</p>
                        <p>Max: {statistics.maxDurationMillis}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-primary mb-2">Rates</h2>
                        <p>Success Rate: {(statistics.successRate * 100)?.toFixed(2)}%</p>
                    </div>
                </div>
            )}

            <div className="glass-panel p-6 rounded-lg shadow-xl">
                <h2 className="text-2xl font-semibold mb-4 text-primary">Execution Logs</h2>
                <div className="max-h-96 overflow-y-auto bg-gray-900 rounded-md p-4 text-sm font-mono">
                    {logs.length === 0 ? (
                        <p className="text-gray-400">No logs available for this execution yet.</p>
                    ) : (
                        logs.map((log) => (
                            <div key={log.id} className="mb-2 last:mb-0 border-b border-gray-700 pb-2">
                                <span className="text-gray-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                <span className={`font-semibold ml-2 ${getStatusColor(log.status)}`}>
                                    {log.status}
                                </span>
                                <span className="ml-2 text-gray-300">Step: {log.stepId}</span>
                                {log.message && <p className="ml-4 text-gray-400">{log.message}</p>}
                                {log.details && (
                                    <pre className="ml-4 mt-1 p-2 bg-gray-800 rounded text-red-300 overflow-x-auto">
                                        {log.details}
                                    </pre>
                                )}
                                {log.duration && (
                                    <p className="ml-4 text-gray-500">Duration: {log.duration}ms</p>
                                )}
                            </div>
                        ))
                    )}
                    <div ref={logsEndRef} />
                </div>
            </div>
        </div>
    );
};

export default WorkflowMonitorPage;