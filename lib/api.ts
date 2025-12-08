import { WorkflowVariable, VariableScope } from "../types/variable";
import { ExecutionLog, WorkflowExecutionStatistics } from "../types/execution";
import { AgentMemory, AgentMemoryType } from "../types/agent-memory";
import { getSession } from "next-auth/react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

const getAuthHeaders = async (): Promise<Record<string, string>> => {
    const session = await getSession();
    if (session && (session as any).accessToken) {
        return {
            "Authorization": `Bearer ${(session as any).accessToken}`
        };
    }
    return {};
};

export const api = {
    async get(endpoint: string) {
        const headers = await getAuthHeaders();
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: headers
        });
        if (!res.ok) throw new Error(`GET ${endpoint} failed: ${res.statusText}`);
        return res.json();
    },

    async post(endpoint: string, body: any) {
        const authHeaders = await getAuthHeaders();
        try {
            const res = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...authHeaders
                },
                body: JSON.stringify(body),
            });
            if (!res.ok) {
                const text = await res.text();
                console.error(`POST ${endpoint} failed: ${res.status} ${res.statusText}`, text);
                throw new Error(`POST ${endpoint} failed: ${res.statusText} - ${text}`);
            }
            return res.json();
        } catch (error) {
            console.error(`Network error in POST ${endpoint}:`, error);
            throw error;
        }
    },

    async put(endpoint: string, body: any) {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                ...authHeaders
            },
            body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error(`PUT ${endpoint} failed: ${res.statusText}`);
        return res.json();
    },

    async delete(endpoint: string) {
        const headers = await getAuthHeaders();
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "DELETE",
            headers: headers
        });
        if (!res.ok) throw new Error(`DELETE ${endpoint} failed: ${res.statusText}`);
        if (res.status === 204) return;
        return res.json().catch(() => { });
    },

    async postStream(endpoint: string, body: any): Promise<ReadableStreamDefaultReader<Uint8Array> | undefined> {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...authHeaders
            },
            body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error(`POST STREAM ${endpoint} failed: ${res.statusText}`);
        return res.body?.getReader();
    },
    // Templates
    getTemplates: async (categoryId?: string, search?: string) => {
        const params = new URLSearchParams();
        if (categoryId) params.append('categoryId', categoryId);
        if (search) params.append('search', search);
        const queryString = params.toString() ? `?${params.toString()}` : '';
        return api.get(`/api/templates${queryString}`);
    },

    getTemplateCategories: async () => {
        return api.get('/api/templates/categories');
    },

    getTemplateById: async (id: string) => {
        return api.get(`/api/templates/${id}`);
    },

    useTemplate: async (templateId: string, name?: string) => {
        return api.post(`/api/templates/${templateId}/use`, { name });
    },

    createTemplate: async (workflowId: string, name: string, description: string, categoryId?: string) => {
        return api.post('/api/templates', { workflowId, name, description, categoryId });
    },

    // Workflow Versioning
    createVersion: async (workflowId: string, name: string, description: string) => {
        return api.post(`/api/workflows/${workflowId}/versions`, { name, description });
    },

    getVersions: async (workflowId: string) => {
        return api.get(`/api/workflows/${workflowId}/versions`);
    },

    restoreVersion: async (workflowId: string, versionId: string) => {
        return api.post(`/api/workflows/${workflowId}/versions/${versionId}/restore`, {});
    },

    // Knowledge Base
    getKnowledgeBases: async () => {
        return api.get('/api/knowledge-bases');
    },

    // Workflow Variables
    createVariable: async (variable: WorkflowVariable) => {
        return api.post("/api/variables", variable);
    },

    getVariableById: async (id: number): Promise<WorkflowVariable> => {
        return api.get(`/api/variables/${id}`);
    },

    getGlobalVariables: async (): Promise<WorkflowVariable[]> => {
        return api.get("/api/variables/global");
    },

    getWorkflowVariables: async (workflowId: number): Promise<WorkflowVariable[]> => {
        return api.get(`/api/variables/workflow/${workflowId}`);
    },

    getVariableByNameAndScope: async (name: string, scope: VariableScope): Promise<WorkflowVariable> => {
        return api.get(`/api/variables/name?name=${name}&scope=${scope}`);
    },

    getVariableByNameAndWorkflowIdAndScope: async (name: string, workflowId: number, scope: VariableScope): Promise<WorkflowVariable> => {
        return api.get(`/api/variables/name/${workflowId}?name=${name}&scope=${scope}`);
    },

    updateVariable: async (id: number, variable: WorkflowVariable): Promise<WorkflowVariable> => {
        return api.put(`/api/variables/${id}`, variable);
    },

    deleteVariable: async (id: number): Promise<void> => {
        return api.delete(`/api/variables/${id}`);
    },

    // Workflow Execution Monitoring
    getExecutionLogs: async (workflowExecutionId: number): Promise<ExecutionLog[]> => {
        return api.get(`/api/workflow-executions/${workflowExecutionId}/logs`);
    },

    getExecutionLogsForStep: async (workflowExecutionId: number, stepId: string): Promise<ExecutionLog[]> => {
        return api.get(`/api/workflow-executions/${workflowExecutionId}/steps/${stepId}/logs`);
    },

    getGlobalExecutionStatistics: async (): Promise<WorkflowExecutionStatistics> => {
        return api.get("/api/workflow-executions/statistics/global");
    },

    getWorkflowExecutionStatistics: async (workflowId: number): Promise<WorkflowExecutionStatistics> => {
        return api.get(`/api/workflow-executions/${workflowId}/statistics`);
    },

    getWorkflowExecutions: async (workflowId: string): Promise<any[]> => {
        return api.get(`/api/workflows/${workflowId}/history`);
    },

    // Agent Memory
    createAgentMemory: async (agentId: string, memory: Omit<AgentMemory, 'id' | 'agentId' | 'timestamp'>): Promise<AgentMemory> => {
        return api.post(`/api/agents/${agentId}/memories`, memory);
    },

    getAgentMemoriesByAgentId: async (agentId: string): Promise<AgentMemory[]> => {
        return api.get(`/api/agents/${agentId}/memories`);
    },

    getAgentMemoriesByAgentIdAndType: async (agentId: string, type: AgentMemoryType): Promise<AgentMemory[]> => {
        return api.get(`/api/agents/${agentId}/memories/type/${type}`);
    },

    searchAgentMemories: async (agentId: string, type: AgentMemoryType, keyword: string): Promise<AgentMemory[]> => {
        return api.get(`/api/agents/${agentId}/memories/search?type=${type}&keyword=${keyword}`);
    },

    getLatestAgentMemoriesForContext: async (agentId: string, limit: number = 10): Promise<AgentMemory[]> => {
        return api.get(`/api/agents/${agentId}/memories/latest?limit=${limit}`);
    },

    getAgentMemoryById: async (id: number): Promise<AgentMemory> => {
        return api.get(`/api/memories/${id}`);
    },

    deleteAgentMemory: async (id: number): Promise<void> => {
        return api.delete(`/api/memories/${id}`);
    },

    // ===== Trigger Management =====

    createTrigger: async (workflowId: string, trigger: any) => {
        return api.post(`/api/workflows/${workflowId}/triggers`, trigger);
    },

    getTriggers: async (workflowId: string) => {
        return api.get(`/api/workflows/${workflowId}/triggers`);
    },

    updateTrigger: async (triggerId: string, trigger: any) => {
        return api.put(`/api/workflows/triggers/${triggerId}`, trigger);
    },

    deleteTrigger: async (triggerId: string) => {
        return api.delete(`/api/workflows/triggers/${triggerId}`);
    },

    getWebhookLogs: async (triggerId: string, page: number = 0, size: number = 20) => {
        return api.get(`/api/workflows/triggers/${triggerId}/logs?page=${page}&size=${size}`);
    },
};
