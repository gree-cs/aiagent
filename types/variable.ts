export enum VariableScope {
    GLOBAL = "GLOBAL",
    WORKFLOW = "WORKFLOW",
    STEP = "STEP",
}

export enum VariableType {
    STRING = "STRING",
    NUMBER = "NUMBER",
    BOOLEAN = "BOOLEAN",
    OBJECT = "OBJECT",
    ARRAY = "ARRAY",
}

export interface WorkflowVariable {
    id?: number;
    name: string;
    type: VariableType;
    value: string;
    scope: VariableScope;
    workflowId?: number;
}
