export enum AgentMemoryType {
    FACT = "FACT",
    OBSERVATION = "OBSERVATION",
    CONVERSATION = "CONVERSATION",
    ACTION = "ACTION",
    PLAN = "PLAN",
}

export interface AgentMemory {
    id?: number;
    agentId: string;
    type: AgentMemoryType;
    content: string;
    timestamp: string; // ISO string
    embedding?: number[]; // Representing byte[] as number[] for simplicity on frontend
    metadata?: string; // JSON string
}
