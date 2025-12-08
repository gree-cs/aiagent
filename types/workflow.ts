
import { Node, Edge } from 'reactflow';

// 基础步骤类型
// 基础步骤类型
export type StepType = 'LLM' | 'HTTP_REQUEST' | 'CONDITION' | 'LOOP' | 'MCP_TOOL' | 'KNOWLEDGE_BASE' | 'WEB_SCRAPER' | 'START' | 'END' | 'APPROVAL' | 'SUB_WORKFLOW' | 'MEMORY' | 'SEARCH';

// 循环类型
export type LoopType = 'while' | 'forEach' | 'for';

// 条件分支
export interface ConditionalBranch {
  trueSteps: string[];
  falseSteps: string[];
}

// 循环配置
export interface LoopConfig {
  type: LoopType;
  condition?: string;
  loopVariable?: string;
  maxIterations?: number;
  bodySteps: string[];
}

// 基础节点数据
export interface BaseNodeData {
  label: string;
  type: StepType;
  config?: any;
  position?: { x: number; y: number };
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// 条件节点数据
export interface ConditionalNodeData extends BaseNodeData {
  type: 'CONDITION';
  condition: string;
  trueBranch: string[];
  falseBranch: string[];
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// 循环节点数据
export interface LoopNodeData extends BaseNodeData {
  type: 'LOOP';
  loopType: LoopType;
  condition?: string;
  loopVariable?: string;
  maxIterations?: number;
  loopBody: string[];
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// LLM 节点数据
export interface LlmNodeData extends BaseNodeData {
  type: 'LLM';
  prompt: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// HTTP 节点数据
export interface HttpNodeData extends BaseNodeData {
  type: 'HTTP_REQUEST';
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// MCP 工具节点数据
export interface McpNodeData extends BaseNodeData {
  type: 'MCP_TOOL';
  server: string;
  tool: string;
  args?: Record<string, any>;
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// 知识库节点数据
export interface KnowledgeBaseNodeData extends BaseNodeData {
  type: 'KNOWLEDGE_BASE';
  config?: {
    knowledgeBaseId?: string;
    query?: string;
    topK?: number;
  };
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// 审批节点数据
export interface ApprovalNodeData extends BaseNodeData {
  type: 'APPROVAL';
  config?: {
    message?: string;
    approver?: string;
  };
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// 子工作流节点数据
export interface SubWorkflowNodeData extends BaseNodeData {
  type: 'SUB_WORKFLOW';
  config?: {
    workflowId?: string;
    inputMappings?: Record<string, string>;
    outputMappings?: Record<string, string>;
  };
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// 内存节点数据
export interface MemoryNodeData extends BaseNodeData {
  type: 'MEMORY';
  config?: {
    action?: 'READ' | 'WRITE';
    content?: string; // For WRITE
    query?: string;   // For READ
    limit?: number;   // For READ
    metadata?: string; // JSON string for WRITE
  };
}

// 搜索节点数据
export interface SearchNodeData extends BaseNodeData {
  type: 'SEARCH';
  config?: {
    query?: string;
  };
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

// 节点数据联合类型
export type WorkflowNodeData =
  | ConditionalNodeData
  | LoopNodeData
  | LlmNodeData
  | HttpNodeData
  | McpNodeData
  | KnowledgeBaseNodeData
  | ApprovalNodeData
  | SubWorkflowNodeData
  | MemoryNodeData
  | SearchNodeData;

// React Flow 节点
export type WorkflowNode = Node<WorkflowNodeData>;

// React Flow 边
export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  data?: {
    branchType?: 'true' | 'false';
    condition?: string;
  };
}

// 工作流步骤（后端格式）
export interface WorkflowStep {
  id: string;
  type: StepType;
  config: string; // JSON 字符串
  condition?: string;
  trueBranchSteps?: string;
  falseBranchSteps?: string;
  loopBodySteps?: string;
  maxIterations?: number;
  loopVariable?: string;
  parentStepId?: string;
  positionX?: number;
  positionY?: number;
}

// 工作流定义
export interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  createdAt?: string;
  updatedAt?: string;
}

// 工作流执行结果
export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: 'SUCCESS' | 'FAILED' | 'RUNNING';
  startTime: string;
  endTime?: string;
  executionLog: string;
  context?: Record<string, any>;
}

// 节点类型配置
export interface NodeTypeConfig {
  type: StepType;
  label: string;
  description: string;
  icon: string;
  color: string;
  backgroundColor: string;
  category: 'ai' | 'logic' | 'data' | 'external';
  configurable: boolean;
  hasMultipleOutputs?: boolean;
  handleConfig?: {
    targets?: number;
    sources?: number;
    sourcePositions?: string[];
  };
  defaultConfig?: any;
}

// 节点模板
export interface NodeTemplate {
  type: StepType;
  label: string;
  defaultConfig: any;
  description: string;
}

// 工作流验证结果
export interface WorkflowValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

// 验证错误
export interface ValidationError {
  nodeId: string;
  nodeType: string;
  message: string;
  severity: 'error';
}

// 验证警告
export interface ValidationWarning {
  nodeId: string;
  nodeType: string;
  message: string;
  severity: 'warning';
}

// 变量引用
export interface VariableReference {
  nodeId: string;
  variableName: string;
  fullPath: string;
  type: string;
}

// Error Handling Configuration
export interface ErrorHandlingConfig {
  enabled: boolean;
  maxRetries: number;
  initialDelayMillis: number;
  retryableExceptions?: string[];
  ignoreExceptions?: string[];
  circuitBreakerEnabled?: boolean;
  failureThreshold?: number;
  resetTimeoutMillis?: number;
}

// 执行上下文
export interface ExecutionContext {
  variables: Record<string, any>;
  currentNodeId?: string;
  iterationCount?: number;
  branchTaken?: 'true' | 'false';
  loopVariable?: string;
  parentContext?: ExecutionContext;
}

// 工作流版本
export interface WorkflowVersion {
  id: string;
  workflowId: string;
  versionNumber: number;
  name: string;
  description: string;
  workflowDefinition: string; // JSON string
  createdAt: string;
}