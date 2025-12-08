export enum ExecutionStatus {
    PENDING = "PENDING",
    STARTED = "STARTED",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED",
    SKIPPED = "SKIPPED",
    CANCELLED = "CANCELLED",
    WAITING_FOR_APPROVAL = "WAITING_FOR_APPROVAL",
}

export interface ExecutionLog {
    id: number;
    workflowExecutionId: number;
    stepId: string;
    timestamp: string; // ISO string
    status: ExecutionStatus;
    message?: string;
    details?: string;
    duration?: number; // in milliseconds
}

export interface WorkflowExecutionStatistics {
    totalExecutions: number;
    successfulExecutions: number;
    failedExecutions: number;
    averageDurationMillis: number;
    minDurationMillis: number;
    maxDurationMillis: number;
    successRate: number;
}
