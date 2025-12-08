"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import ReactFlow, {
    ReactFlowProvider,
    addEdge,
    useNodesState,
    useEdgesState,
    Controls,
    Background,
    Connection,
    Edge,
    Node,
    MarkerType,
    NodeMouseHandler,
    NodeTypes,
    MiniMap,
    reconnectEdge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import Sidebar from './Sidebar';
import PropertyPanel from './PropertyPanel';
import ConditionalPanel from './panels/ConditionalPanel';
import LoopPanel from './panels/LoopPanel';
import { ConditionalNode } from './nodes/ConditionalNode';
import { LoopNode } from './nodes/LoopNode';
import { StandardNode } from './nodes/StandardNode';
import { ApprovalNode } from './nodes/ApprovalNode';
import { SubWorkflowNode } from './nodes/SubWorkflowNode';
import { KBQueryNode } from './nodes/KBQueryNode';
import { WebScraperNode } from './nodes/WebScraperNode';
import MemoryNode from './nodes/MemoryNode';
import SearchNode from './nodes/SearchNode';

import VariableManager, { WorkflowVariable } from './VariableManager';
import TemplatesModal from './TemplatesModal';
import CustomEdge from './CustomEdge';
import ExecutionHistoryPanel from './ExecutionHistoryPanel';
import { WorkflowWebSocket, ExecutionStatusMessage } from '@/lib/workflowWebSocket';
import { api } from '@/lib/api';
import { createNewNode, getNodeTypeConfig } from '@/lib/nodeTypes';
import { getLayoutedElements } from '@/lib/layoutUtils';
import {
    Save, Play, Plus, MousePointer2, Move, Maximize,
    ZoomIn, ZoomOut, LayoutTemplate, ArrowLeft, Settings,
    Download, Upload, Trash2, X, ChevronRight, Loader2, Clock,
    Variable, Network, Brain, Database, Wrench, Bot, BarChart2,
    Webhook
} from 'lucide-react';
import { WorkflowNodeData } from '@/types/workflow';

import ExecutionHistoryModal from './ExecutionHistoryModal';
import SaveTemplateModal from './SaveTemplateModal';
import { VersionHistoryPanel } from './VersionHistoryPanel';
import AnalyticsDashboard from './AnalyticsDashboard';
import MemoryManager from './MemoryManager';
import KnowledgeBaseManager from './KnowledgeBaseManager';
import ToolManager from './ToolManager';
import AgentManager from './AgentManager';
import { TriggerManager } from './TriggerManager';

const initialNodes: Node[] = [];
let id = 1;
const getId = () => `node_${id++}`;

// 自定义节点类型映射
const nodeTypes: NodeTypes = {
    conditional: ConditionalNode,
    loop: LoopNode,
    standard: StandardNode,
    approval: ApprovalNode,
    subWorkflow: SubWorkflowNode,
    knowledgeBase: KBQueryNode,
    memory: MemoryNode,
    webScraper: WebScraperNode,
    search: SearchNode,
};

const edgeTypes = {
    custom: CustomEdge,
};

interface WorkflowCanvasProps {
    workflowId: string;
}

const WorkflowCanvasContent = ({ workflowId }: WorkflowCanvasProps) => {
    const reactFlowWrapper = useRef<HTMLDivElement>(null);
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
    const [workflowName, setWorkflowName] = useState("");
    const [saving, setSaving] = useState(false);
    const [executing, setExecuting] = useState(false);
    const [executionResult, setExecutionResult] = useState<any>(null);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const [workflow, setWorkflow] = useState<any>(null);
    const [variables, setVariables] = useState<WorkflowVariable[]>([]);
    const [isVariableManagerOpen, setIsVariableManagerOpen] = useState(false);

    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [isMemoryManagerOpen, setIsMemoryManagerOpen] = useState(false);
    const [isKbManagerOpen, setIsKbManagerOpen] = useState(false);
    const [isToolManagerOpen, setIsToolManagerOpen] = useState(false);
    const [isAgentManagerOpen, setIsAgentManagerOpen] = useState(false);
    const [isTriggerManagerOpen, setIsTriggerManagerOpen] = useState(false);
    const [isSaveTemplateModalOpen, setIsSaveTemplateModalOpen] = useState(false);
    const [isVersionHistoryOpen, setIsVersionHistoryOpen] = useState(false);
    const wsRef = useRef<WorkflowWebSocket | null>(null);
    const [replayMode, setReplayMode] = useState(false);

    const handleReplay = async (executionId: string) => {
        setReplayMode(true);
        try {
            const steps = await api.get(`/api/executions/${executionId}/steps`);
            console.log("Replay steps:", steps);

            // Reset nodes first
            setNodes((nds) => nds.map(node => ({
                ...node,
                data: {
                    ...node.data,
                    executionStatus: 'pending',
                    executionResult: undefined
                }
            })));

            // Apply steps
            setNodes((nds) => nds.map(node => {
                const nodeData = node.data as any;
                const stepId = nodeData.sourceStepId || node.id;

                const stepExecutions = steps.filter((s: any) => s.stepId === stepId);
                const lastExecution = stepExecutions[stepExecutions.length - 1];

                if (lastExecution) {
                    let executionStatus = 'pending';
                    if (lastExecution.status === 'RUNNING') executionStatus = 'running';
                    else if (lastExecution.status === 'COMPLETED') executionStatus = 'completed';
                    else if (lastExecution.status === 'FAILED') executionStatus = 'failed';
                    else if (lastExecution.status === 'SKIPPED') executionStatus = 'skipped';
                    else if (lastExecution.status === 'WAITING_FOR_APPROVAL') executionStatus = 'waiting_for_approval';

                    return {
                        ...node,
                        data: {
                            ...node.data,
                            executionStatus,
                            executionResult: {
                                status: lastExecution.status.toLowerCase(),
                                output: JSON.parse(lastExecution.output || '{}'),
                                error: lastExecution.error
                            }
                        }
                    };
                }
                return node;
            }));

        } catch (error) {
            console.error("Failed to fetch replay data", error);
            alert("Failed to load replay data");
            setReplayMode(false);
        }
    };

    const handleResume = async (executionId: string) => {
        setExecuting(true);
        setIsHistoryOpen(false); // Close history panel

        try {
            // 1. Fetch current state (similar to replay)
            const steps = await api.get(`/api/executions/${executionId}/steps`);
            console.log("Resume steps:", steps);

            // Update nodes with executionId and status
            setNodes((nds) => nds.map(node => {
                const nodeData = node.data as any;
                const stepId = nodeData.sourceStepId || node.id;

                const stepExecutions = steps.filter((s: any) => s.stepId === stepId);
                const lastExecution = stepExecutions[stepExecutions.length - 1];

                let executionStatus = 'pending';
                let executionResult = undefined;

                if (lastExecution) {
                    if (lastExecution.status === 'RUNNING') executionStatus = 'running';
                    else if (lastExecution.status === 'COMPLETED') executionStatus = 'completed';
                    else if (lastExecution.status === 'FAILED') executionStatus = 'failed';
                    else if (lastExecution.status === 'SKIPPED') executionStatus = 'skipped';
                    else if (lastExecution.status === 'WAITING_FOR_APPROVAL') executionStatus = 'waiting_for_approval';

                    executionResult = {
                        status: lastExecution.status.toLowerCase(),
                        output: JSON.parse(lastExecution.output || '{}'),
                        error: lastExecution.error
                    };
                }

                return {
                    ...node,
                    data: {
                        ...node.data,
                        executionId: executionId, // CRITICAL: Set executionId for actions
                        executionStatus,
                        executionResult
                    }
                };
            }));

            // 2. Reconnect WebSocket
            const ws = new WorkflowWebSocket();
            wsRef.current = ws;

            await new Promise<void>((resolve) => {
                ws.connect(executionId, (message: ExecutionStatusMessage) => {
                    handleStatusMessage(message);
                });
                setTimeout(resolve, 500);
            });

            console.log(`Resumed monitoring for execution ${executionId}`);

        } catch (error) {
            console.error("Failed to resume execution", error);
            alert("Failed to resume execution");
            setExecuting(false);
        }
    };





    const onConnect = useCallback(
        (params: Connection) => {
            // Determine edge type based on source handle
            const edgeType = params.sourceHandle === 'true' ? 'true' :
                params.sourceHandle === 'false' ? 'false' :
                    params.sourceHandle === 'body' ? 'loop' : 'main';

            setEdges((eds) => addEdge({
                ...params,
                type: 'custom',
                data: { edgeType },
                markerEnd: { type: MarkerType.ArrowClosed },
                animated: true,
                reconnectable: true,
            }, eds));
        },
        [setEdges],
    );

    const onReconnect = useCallback(
        (oldEdge: Edge, newConnection: Connection) => {
            setEdges((els) => reconnectEdge(oldEdge, newConnection, els));
        },
        [setEdges]
    );

    const onReconnectStart = useCallback(() => {
        // console.log('onReconnectStart');
    }, []);

    const onReconnectEnd = useCallback((_: any, edge: Edge) => {
        // console.log('onReconnectEnd');
    }, []);

    const handleEditNode = useCallback((nodeId: string) => {
        setNodes((nds) => {
            const node = nds.find((n) => n.id === nodeId);
            if (node) setSelectedNode(node);
            return nds;
        });
    }, [setNodes]);

    const handleDeleteNode = useCallback((nodeId: string) => {
        setNodes((nds) => nds.filter((n) => n.id !== nodeId));
        setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
        setSelectedNode((prev) => (prev?.id === nodeId ? null : prev));
    }, [setNodes, setEdges]);

    const loadWorkflow = useCallback(async () => {
        try {
            const workflow = await api.get(`/api/workflows/${workflowId}`);
            console.log("Loaded workflow:", workflow);
            setWorkflowName(workflow.name);

            // Load variables
            if (workflow.variables) {
                try {
                    setVariables(JSON.parse(workflow.variables));
                } catch (e) {
                    console.error("Failed to parse variables", e);
                    setVariables([]);
                }
            }

            // Convert linear steps to graph nodes
            if (workflow.steps && workflow.steps.length > 0) {
                const newNodes: Node[] = [];
                const newEdges: Edge[] = [];

                workflow.steps.forEach((step: any, index: number) => {
                    const nodeId = step.clientId || `node_${index}`;

                    // Create node with proper type and configuration
                    let nodeType;
                    switch (step.type) {
                        case 'CONDITION':
                            nodeType = 'conditional';
                            break;
                        case 'LOOP':
                            nodeType = 'loop';
                            break;
                        case 'APPROVAL':
                            nodeType = 'approval';
                            break;
                        case 'SUB_WORKFLOW':
                            nodeType = 'subWorkflow';
                            break;
                        case 'MEMORY':
                            nodeType = 'memory';
                            break;
                        case 'KNOWLEDGE_BASE':
                            nodeType = 'knowledgeBase';
                            break;
                        case 'SEARCH':
                            nodeType = 'search';
                            break;
                        default:
                            nodeType = 'standard'; // All other types use standard node
                    }

                    // Parse config
                    let nodeData: any = {
                        label: `${step.type} Node`,
                        type: step.type, // Store original backend type
                        sourceStepId: step.id, // Store backend UUID for execution mapping
                        config: {},
                        onEdit: handleEditNode,
                        onDelete: handleDeleteNode
                    };

                    if (step.type === 'LLM') {
                        nodeData.label = 'LLM 生成';
                        nodeData.config = { prompt: step.config };
                    } else if (step.type === 'HTTP_REQUEST') {
                        nodeData.label = 'HTTP 请求';
                        try {
                            nodeData.config = JSON.parse(step.config || '{}');
                        } catch (e) { nodeData.config = {}; }
                    } else if (step.type === 'KNOWLEDGE_BASE') {
                        nodeData.label = '知识库检索';
                        try {
                            nodeData.config = JSON.parse(step.config || '{}');
                        } catch (e) { nodeData.config = {}; }
                    } else if (step.type === 'CONDITION') {
                        nodeData.label = 'IF 条件';
                        nodeData.config = {
                            condition: step.condition,
                            trueBranch: JSON.parse(step.trueBranchSteps || '[]'),
                            falseBranch: JSON.parse(step.falseBranchSteps || '[]')
                        };
                    } else if (step.type === 'LOOP') {
                        nodeData.label = '循环';
                        nodeData.config = {
                            loopType: step.loopType,
                            condition: step.condition,
                            loopVariable: step.loopVariable,
                            maxIterations: step.maxIterations,
                            loopBody: JSON.parse(step.loopBodySteps || '[]')
                        };
                    } else if (step.type === 'START') {
                        nodeData.label = '开始';
                    } else if (step.type === 'END') {
                        nodeData.label = '结束';
                    } else if (step.type === 'APPROVAL') {
                        nodeData.label = '人工审批';
                        try {
                            nodeData.config = JSON.parse(step.config || '{}');
                        } catch (e) { nodeData.config = {}; }
                    } else if (step.type === 'SEARCH') {
                        nodeData.label = 'Web Search';
                        try {
                            nodeData.config = JSON.parse(step.config || '{}');
                        } catch (e) { nodeData.config = {}; }
                    }

                    const position = { x: step.positionX || 100 + index * 200, y: step.positionY || 100 };

                    // Node styling
                    let nodeStyle = {};
                    if (step.type === 'START') nodeStyle = { background: '#10b981', color: 'white', border: 'none' };
                    if (step.type === 'END') nodeStyle = { background: '#ef4444', color: 'white', border: 'none' };

                    newNodes.push({
                        id: nodeId,
                        type: nodeType,
                        position,
                        data: nodeData,
                        style: nodeStyle,
                    });
                });

                setNodes(newNodes);

                // Create ID Map: Backend UUID -> ReactFlow Node ID
                const idMap = new Map<string, string>();
                workflow.steps.forEach((step: any, index: number) => {
                    const nodeId = step.clientId || `node_${index}`;
                    idMap.set(step.id, nodeId);
                });

                // Identify Child Steps to separate Main Flow
                const childStepIds = new Set<string>();
                workflow.steps.forEach((step: any) => {
                    const addIds = (jsonStr: string) => {
                        if (!jsonStr) return;
                        try {
                            const ids = JSON.parse(jsonStr);
                            if (Array.isArray(ids)) ids.forEach(id => childStepIds.add(id));
                        } catch (e) { }
                    };
                    addIds(step.trueBranchSteps);
                    addIds(step.falseBranchSteps);
                    addIds(step.loopBodySteps);
                });

                // Restore Edges
                if (workflow.edgeSnapshot) {
                    try {
                        const savedEdges = JSON.parse(workflow.edgeSnapshot);
                        setEdges(savedEdges);
                    } catch (e) {
                        console.error("Failed to parse edge snapshot", e);
                        reconstructEdges();
                    }
                } else {
                    reconstructEdges();
                }

                function reconstructEdges() {
                    // 1. Create Main Flow Edges
                    const mainSteps = workflow.steps.filter((s: any) => !childStepIds.has(s.id));
                    for (let i = 0; i < mainSteps.length - 1; i++) {
                        const sourceId = idMap.get(mainSteps[i].id);
                        const targetId = idMap.get(mainSteps[i + 1].id);
                        if (sourceId && targetId) {
                            newEdges.push({
                                id: `edge_main_${i}`,
                                source: sourceId,
                                target: targetId,
                                type: 'custom',
                                markerEnd: { type: MarkerType.ArrowClosed },
                                animated: true,
                                reconnectable: true,
                            });
                        }
                    }

                    // 2. Create Branch/Loop Edges
                    workflow.steps.forEach((step: any) => {
                        const sourceNodeId = idMap.get(step.id);
                        if (!sourceNodeId) return;

                        const createBranchEdges = (jsonStr: string, handleId: string | null | undefined, prefix: string) => {
                            if (!jsonStr) return;
                            try {
                                const branchIds: string[] = JSON.parse(jsonStr);
                                if (!Array.isArray(branchIds) || branchIds.length === 0) return;

                                // Edge from Parent to First Child
                                const firstChildId = idMap.get(branchIds[0]);
                                if (firstChildId) {
                                    newEdges.push({
                                        id: `edge_${prefix}_${step.id}_to_${branchIds[0]}`,
                                        source: sourceNodeId,
                                        target: firstChildId,
                                        sourceHandle: handleId,
                                        type: 'custom',
                                        markerEnd: { type: MarkerType.ArrowClosed },
                                        animated: true,
                                        reconnectable: true,
                                    });
                                }

                                // Edges between siblings in the branch
                                for (let i = 0; i < branchIds.length - 1; i++) {
                                    const curr = idMap.get(branchIds[i]);
                                    const next = idMap.get(branchIds[i + 1]);
                                    if (curr && next) {
                                        newEdges.push({
                                            id: `edge_${prefix}_${branchIds[i]}_to_${branchIds[i + 1]}`,
                                            source: curr,
                                            target: next,
                                            type: 'custom',
                                            markerEnd: { type: MarkerType.ArrowClosed },
                                            animated: true,
                                            reconnectable: true,
                                        });
                                    }
                                }
                            } catch (e) {
                                console.error("Error parsing branch steps", e);
                            }
                        };

                        if (step.type === 'CONDITION') {
                            createBranchEdges(step.trueBranchSteps, 'true', 'trueBranch');
                            createBranchEdges(step.falseBranchSteps, 'false', 'falseBranch');
                        } else if (step.type === 'LOOP') {
                            createBranchEdges(step.loopBodySteps, 'body', 'loopBody');
                        }
                    });
                    setEdges(newEdges);
                }

                // Update id counter to avoid conflicts
                id = workflow.steps.length + 1;
            }
        } catch (error) {
            console.error("Failed to load workflow", error);
        }
    }, [workflowId, setNodes, setEdges, handleEditNode, handleDeleteNode]);

    // Load existing workflow
    useEffect(() => {
        loadWorkflow();
    }, [loadWorkflow]);

    const onNodeDragStart = useCallback((event: React.DragEvent, nodeType: string, label: string) => {
        // Data transfer is already set in Sidebar, but we can add extra logic here if needed
        console.log(`Drag started: ${nodeType} - ${label}`);
    }, []);

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const type = event.dataTransfer.getData('application/reactflow');

            // check if the dropped element is valid
            if (typeof type === 'undefined' || !type) {
                return;
            }

            const position = reactFlowInstance.screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            const newNode = createNewNode(type as any, position);

            // Attach handlers
            newNode.data.onEdit = handleEditNode;
            newNode.data.onDelete = handleDeleteNode;

            setNodes((nds) => nds.concat(newNode));
        },
        [reactFlowInstance, setNodes, handleEditNode, handleDeleteNode],
    );

    const onNodeClick: NodeMouseHandler = useCallback((event, node) => {
        setSelectedNode(node);
    }, []);

    const updateNodeData = useCallback((nodeId: string, data: any) => {
        setNodes((nds) =>
            nds.map((node) => {
                if (node.id === nodeId) {
                    return { ...node, data };
                }
                return node;
            })
        );
    }, [setNodes]);

    const onNodesDelete = useCallback((deleted: Node[]) => {
        setSelectedNode(null);
        // Remove edges connected to deleted nodes
        const deletedIds = new Set(deleted.map(n => n.id));
        setEdges((eds) => eds.filter(e => !deletedIds.has(e.source) && !deletedIds.has(e.target)));
    }, [setEdges]);

    const onLayout = useCallback(() => {
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
            nodes,
            edges,
            'LR'
        );

        setNodes([...layoutedNodes]);
        setEdges([...layoutedEdges]);
    }, [nodes, edges, setNodes, setEdges]);

    const onEdgesDelete = useCallback((deleted: Edge[]) => {
        // Edges are automatically removed by React Flow
    }, []);

    const saveWorkflow = async () => {
        setSaving(true);
        try {
            // Topological Sort
            const nodeMap = new Map(nodes.map(n => [n.id, n]));
            const inDegree = new Map<string, number>();
            const adj = new Map<string, string[]>();

            // Initialize
            nodes.forEach(node => {
                inDegree.set(node.id, 0);
                adj.set(node.id, []);
            });

            // Build Graph
            edges.forEach(edge => {
                const target = edge.target;
                const source = edge.source;
                inDegree.set(target, (inDegree.get(target) || 0) + 1);
                const neighbors = adj.get(source) || [];
                neighbors.push(target);
                adj.set(source, neighbors);
            });

            // Kahn's Algorithm
            const queue: string[] = [];
            nodes.forEach(node => {
                if ((inDegree.get(node.id) || 0) === 0) {
                    queue.push(node.id);
                }
            });

            const sortedNodes: Node[] = [];
            while (queue.length > 0) {
                const u = queue.shift()!;
                const node = nodeMap.get(u);
                if (node) sortedNodes.push(node);

                const neighbors = adj.get(u) || [];
                neighbors.forEach(v => {
                    inDegree.set(v, (inDegree.get(v) || 0) - 1);
                    if (inDegree.get(v) === 0) {
                        queue.push(v);
                    }
                });
            }

            // Handle cycles or remaining nodes
            if (sortedNodes.length !== nodes.length) {
                console.warn("Cycle detected or disconnected nodes found. Appending remaining nodes.");
                const visited = new Set(sortedNodes.map(n => n.id));
                nodes.forEach(node => {
                    if (!visited.has(node.id)) {
                        sortedNodes.push(node);
                    }
                });
            }

            // Create ID Mapping: ReactFlow ID -> Backend UUID
            const idMapping: Record<string, string> = {};
            nodes.forEach(node => {
                idMapping[node.id] = (node.data as any).sourceStepId || node.id;
            });

            const mapIds = (ids: any): string[] => {
                if (!Array.isArray(ids)) return [];
                return ids.map((id: string) => idMapping[id] || id);
            };

            // Helper to traverse graph and find steps in a branch using Topological Sort
            const findBranchSteps = (startNodeId: string, sourceHandle: string): string[] => {
                // 1. Extract Subgraph (BFS)
                const branchNodes = new Set<string>();
                const branchEdges: { source: string, target: string }[] = [];
                const queue: string[] = [];
                const visited = new Set<string>();

                // Initial edges
                const initialEdges = edges.filter(e => e.source === startNodeId && e.sourceHandle === sourceHandle);
                initialEdges.forEach(e => {
                    if (!visited.has(e.target)) {
                        queue.push(e.target);
                        visited.add(e.target);
                    }
                });

                while (queue.length > 0) {
                    const currentId = queue.shift()!;
                    branchNodes.add(currentId);

                    const currentNode = nodeMap.get(currentId);
                    const isControlNode = currentNode?.type === 'conditional' || currentNode?.type === 'loop';

                    if (!isControlNode) {
                        const nextEdges = edges.filter(e => e.source === currentId);
                        nextEdges.forEach(e => {
                            // Only add if not visited to avoid cycles/duplicates in queue
                            if (!visited.has(e.target)) {
                                visited.add(e.target);
                                queue.push(e.target);
                            }
                            // Add edge to subgraph if target is in branch (or will be)
                            // Actually we just collect all edges originating from current node
                            branchEdges.push({ source: currentId, target: e.target });
                        });
                    }
                }

                // 2. Topological Sort on Subgraph
                const subInDegree = new Map<string, number>();
                const subAdj = new Map<string, string[]>();

                branchNodes.forEach(id => {
                    subInDegree.set(id, 0);
                    subAdj.set(id, []);
                });

                branchEdges.forEach(e => {
                    if (branchNodes.has(e.target)) {
                        subInDegree.set(e.target, (subInDegree.get(e.target) || 0) + 1);
                        subAdj.get(e.source)?.push(e.target);
                    }
                });

                const subQueue: string[] = [];
                branchNodes.forEach(id => {
                    if ((subInDegree.get(id) || 0) === 0) {
                        subQueue.push(id);
                    }
                });

                const sortedBranchIds: string[] = [];
                while (subQueue.length > 0) {
                    const u = subQueue.shift()!;
                    sortedBranchIds.push(u); // Keep as clientId (ReactFlow ID)

                    const neighbors = subAdj.get(u) || [];
                    neighbors.forEach(v => {
                        subInDegree.set(v, (subInDegree.get(v) || 0) - 1);
                        if (subInDegree.get(v) === 0) {
                            subQueue.push(v);
                        }
                    });
                }

                // Handle cycles or disconnected parts in subgraph (fallback to BFS order if topo fails)
                if (sortedBranchIds.length !== branchNodes.size) {
                    console.warn("Cycle detected in branch or disconnected components. Falling back to BFS order.");
                    const remaining = Array.from(branchNodes).filter(id => !sortedBranchIds.includes(id));
                    remaining.forEach(id => sortedBranchIds.push(id)); // Keep as clientId
                }

                return sortedBranchIds;
            };

            const steps = sortedNodes.map(node => {
                const nodeData = node.data as WorkflowNodeData;
                let type = nodeData.type || 'LLM';
                let config = '';
                let step: any = { type };

                // Use backend UUID if available (for updates), otherwise omit (let backend generate)
                if ((nodeData as any).sourceStepId) {
                    step.id = (nodeData as any).sourceStepId;
                }
                step.clientId = node.id; // Always save the ReactFlow ID

                switch (type) {
                    case 'LLM':
                        config = nodeData.config?.prompt ?? 'Tell me a joke about AI';
                        break;
                    case 'HTTP_REQUEST':
                        const httpConfig = nodeData.config || {};
                        config = JSON.stringify({
                            url: httpConfig.url || "https://httpbin.org/get",
                            method: httpConfig.method || "GET",
                            body: httpConfig.body || ""
                        });
                        break;
                    case 'KNOWLEDGE_BASE':
                        config = JSON.stringify(nodeData.config || {});
                        break;
                    case 'SEARCH':
                        config = JSON.stringify(nodeData.config || {});
                        break;
                    case 'CONDITION':
                        step.condition = nodeData.config?.condition || (nodeData as any).condition || '';
                        // Auto-calculate branches from connections
                        const trueBranchIds = findBranchSteps(node.id, 'true');
                        const falseBranchIds = findBranchSteps(node.id, 'false');

                        console.log(`Node ${node.id} (Condition): Detected True Branch:`, trueBranchIds);
                        console.log(`Node ${node.id} (Condition): Detected False Branch:`, falseBranchIds);

                        // Fallback to manual config if no connections found (optional, or just overwrite)
                        // Overwriting is safer to ensure WYSIWYG
                        step.trueBranchSteps = JSON.stringify(trueBranchIds.length > 0 ? trueBranchIds : []);
                        step.falseBranchSteps = JSON.stringify(falseBranchIds.length > 0 ? falseBranchIds : []);
                        break;
                    case 'LOOP':
                        step.loopType = nodeData.config?.loopType || (nodeData as any).loopType || 'while';
                        step.condition = nodeData.config?.condition || (nodeData as any).condition || '';
                        step.loopVariable = nodeData.config?.loopVariable || (nodeData as any).loopVariable || '';
                        step.maxIterations = nodeData.config?.maxIterations || (nodeData as any).maxIterations || 100;

                        // Auto-calculate loop body from 'body' handle connections
                        const loopBodyIds = findBranchSteps(node.id, 'body');
                        console.log(`Node ${node.id} (Loop): Detected Body:`, loopBodyIds);

                        step.loopBodySteps = JSON.stringify(loopBodyIds.length > 0 ? loopBodyIds : []);
                        break;
                    case 'APPROVAL':
                        config = JSON.stringify(nodeData.config || {});
                        break;
                    case 'SUB_WORKFLOW':
                        config = JSON.stringify(nodeData.config || {});
                        break;
                }

                step.config = config;

                // Save node position
                step.positionX = node.position.x;
                step.positionY = node.position.y;

                return step;
            });

            // Fetch current workflow to get name/description
            const currentWf = await api.get(`/api/workflows/${workflowId}`);

            await api.put(`/api/workflows/${workflowId}`, {
                ...currentWf,
                steps: steps,
                edgeSnapshot: JSON.stringify(edges), // Save raw visual edges (using clientId)
                variables: JSON.stringify(variables)
            });

            alert("Workflow saved successfully!");
        } catch (error) {
            console.error("Failed to save", error);
            alert("Failed to save workflow");
        } finally {
            setSaving(false);
        }
    };

    // Memoize nodeTypes and edgeTypes to prevent React Flow warning
    const nodeTypesMemo = React.useMemo(() => nodeTypes, []);
    const edgeTypesMemo = React.useMemo(() => edgeTypes, []);

    const runWorkflow = async () => {
        if (!workflowId) return;

        // Auto-save before running to ensure backend has latest graph
        await saveWorkflow();

        setExecuting(true);
        setExecutionResult(null);

        // Reset all node execution states
        setNodes((nds) => nds.map(node => ({
            ...node,
            data: {
                ...node.data,
                executionStatus: 'pending',
                executionResult: undefined
            }
        })));

        try {
            // 1. Create execution record (PENDING)
            const response = await api.post(`/api/workflows/${workflowId}/executions`, {});
            const executionId = response.executionId;

            if (!executionId) {
                throw new Error('No executionId returned from backend');
            }

            console.log('Workflow execution created with ID:', executionId);

            // Update all nodes with executionId so they can perform actions (like Approval)
            setNodes((nds) => nds.map(node => ({
                ...node,
                data: {
                    ...node.data,
                    executionId: executionId
                }
            })));

            // 2. Initialize WebSocket connection
            const ws = new WorkflowWebSocket();
            wsRef.current = ws;

            // Connect WebSocket and wait for subscription
            await new Promise<void>((resolve, reject) => {
                ws.connect(executionId, (message: ExecutionStatusMessage) => {
                    handleStatusMessage(message);
                });

                // We need a way to know when subscription is ready. 
                // Currently connect() is void and doesn't return promise.
                // Assuming connect() is fast enough or we can add a callback/promise to it.
                // For now, let's add a small delay to ensure subscription is active
                // A better way would be to update WorkflowWebSocket to return a promise on connect.
                setTimeout(resolve, 500);
            });

            // 3. Start execution
            console.log('Starting execution...');
            await api.post(`/api/workflows/executions/${executionId}/start`, {});

        } catch (error: any) {
            console.error('Failed to execute workflow:', error);
            alert(`Failed to execute workflow: ${error.message || 'Unknown error'}`);
            setExecuting(false);
        }
    };

    // Handle WebSocket status messages
    const handleStatusMessage = (message: ExecutionStatusMessage) => {
        console.log('Status update:', message);

        setNodes((nds) => nds.map(node => {
            const nodeData = node.data as any;
            const stepId = nodeData.sourceStepId || node.id;

            if (stepId === message.stepId) {
                let executionStatus = 'pending';
                if (message.status === 'RUNNING') executionStatus = 'running';
                else if (message.status === 'COMPLETED') executionStatus = 'completed';
                else if (message.status === 'FAILED') executionStatus = 'failed';
                else if (message.status === 'SKIPPED') executionStatus = 'skipped';
                else if (message.status === 'WAITING_FOR_APPROVAL') executionStatus = 'waiting_for_approval';

                return {
                    ...node,
                    data: {
                        ...node.data,
                        executionStatus,
                        executionResult: message.type === 'STEP_COMPLETED' || message.type === 'STEP_FAILED' ? {
                            status: message.status.toLowerCase(),
                            output: message.output,
                            error: message.error
                        } : node.data.executionResult
                    }
                };
            }
            return node;
        }));
    };

    // Templates Modal State
    const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
    const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

    const handleSelectTemplate = (newNodes: Node[], newEdges: Edge[]) => {
        // Attach handlers to new nodes
        const nodesWithHandlers = newNodes.map(node => ({
            ...node,
            data: {
                ...node.data,
                onEdit: handleEditNode,
                onDelete: handleDeleteNode
            }
        }));

        setNodes(nodesWithHandlers);
        setEdges(newEdges);
        setIsTemplatesModalOpen(false);
        // Fit view after a short delay to allow rendering
        setTimeout(() => reactFlowInstance?.fitView(), 100);
    };

    return (
        <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
            <Sidebar onDragStart={onNodeDragStart} />

            <div className="flex-1 flex flex-col h-full relative">
                {/* Toolbar */}
                <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-10">
                    <div className="flex items-center gap-4">
                        <h1 className="font-bold text-slate-700">Workflow Editor</h1>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                                className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors flex items-center gap-2 ${isHistoryOpen
                                    ? 'bg-blue-50 text-blue-600 border-blue-200'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                    }`}
                            >
                                <Clock className="w-4 h-4" />
                                History
                            </button>
                            <button
                                onClick={() => setIsTemplatesModalOpen(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                            >
                                <LayoutTemplate className="w-4 h-4 text-blue-500" />
                                Templates
                            </button>
                            <button
                                onClick={() => setIsVariableManagerOpen(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                            >
                                <Variable className="w-4 h-4 text-purple-500" />
                                Variables
                                {variables.length > 0 && (
                                    <span className="bg-purple-100 text-purple-600 text-xs px-1.5 py-0.5 rounded-full">
                                        {variables.length}
                                    </span>
                                )}
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={saveWorkflow}
                                disabled={saving}
                                className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Save
                            </button>

                            <div className="h-6 w-px bg-gray-200 mx-1" />

                            <button
                                onClick={() => setIsSaveTemplateModalOpen(true)}
                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-md flex items-center gap-2"
                                title="Save as Template"
                            >
                                <LayoutTemplate className="w-5 h-5" />
                                <span className="text-sm hidden md:inline">Template</span>
                            </button>

                            <button
                                onClick={() => setIsVersionHistoryOpen(true)}
                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-md flex items-center gap-2"
                                title="Version History"
                            >
                                <Clock className="w-5 h-5" />
                                <span className="text-sm hidden md:inline">Versions</span>
                            </button>

                            <button
                                onClick={() => setIsAnalyticsOpen(true)}
                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-md flex items-center gap-2"
                                title="Analytics"
                            >
                                <BarChart2 className="w-5 h-5" />
                                <span className="text-sm hidden md:inline">Analytics</span>
                            </button>

                            <div className="h-6 w-px bg-gray-200 mx-1" />

                            <button
                                onClick={() => setIsAgentManagerOpen(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                            >
                                <Bot className="w-4 h-4 text-indigo-500" />
                                Agents
                            </button>
                            <button
                                onClick={() => setIsToolManagerOpen(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                            >
                                <Wrench className="w-4 h-4 text-orange-500" />
                                Tools
                            </button>
                            <button
                                onClick={() => setIsKbManagerOpen(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                            >
                                <Database className="w-4 h-4 text-blue-500" />
                                KB
                            </button>
                            <button
                                onClick={() => setIsMemoryManagerOpen(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                            >
                                <Brain className="w-4 h-4 text-orange-500" />
                                Memory
                            </button>
                            <button
                                onClick={() => setIsTriggerManagerOpen(!isTriggerManagerOpen)}
                                className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${isTriggerManagerOpen
                                    ? 'bg-blue-50 border-blue-500 text-blue-700'
                                    : 'border-transparent text-slate-600 hover:bg-slate-100'
                                    }`}
                            >
                                <Webhook className="w-4 h-4 text-blue-500" />
                                触发器
                            </button>

                            <div className="h-6 w-px bg-gray-200 mx-1" />

                            <button
                                onClick={runWorkflow}
                                disabled={executing}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50"
                            >
                                {executing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                                Run
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex-1 relative" ref={reactFlowWrapper}>
                    {replayMode && (
                        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-indigo-600 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
                            <Clock className="w-4 h-4" />
                            <span className="font-medium">Replay Mode</span>
                            <button
                                onClick={() => {
                                    setReplayMode(false);
                                    // Reset nodes
                                    setNodes((nds) => nds.map(node => ({
                                        ...node,
                                        data: {
                                            ...node.data,
                                            executionStatus: 'pending',
                                            executionResult: undefined
                                        }
                                    })));
                                }}
                                className="ml-2 p-1 hover:bg-indigo-500 rounded-full"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onReconnect={onReconnect}
                        onReconnectStart={onReconnectStart}
                        onReconnectEnd={onReconnectEnd}
                        onInit={setReactFlowInstance}
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        onNodeClick={onNodeClick} // Kept from original
                        onNodesDelete={onNodesDelete} // Kept from original
                        onEdgesDelete={onEdgesDelete} // Kept from original
                        nodeTypes={nodeTypesMemo} // Changed from nodeTypes
                        edgeTypes={edgeTypesMemo} // Kept from original
                        fitView
                        className="bg-slate-50"
                    >
                        <Controls className="bg-white border-slate-200 shadow-sm" />
                        <MiniMap
                            className="border border-slate-200 shadow-sm rounded-lg overflow-hidden"
                            nodeColor={(node: any) => {
                                switch (node.type) {
                                    case 'START': return '#10b981';
                                    case 'END': return '#ef4444';
                                    case 'CONDITION': return '#f59e0b';
                                    case 'LOOP': return '#8b5cf6';
                                    default: return '#3b82f6';
                                }
                            }}
                            maskColor="rgba(241, 245, 249, 0.7)"
                        />
                        <Background color="#cbd5e1" gap={16} />
                    </ReactFlow>

                    {/* Property Panel - Right Drawer */}
                    {selectedNode && (
                        <div className="absolute top-4 right-4 bottom-4 z-20 flex">
                            <PropertyPanel
                                selectedNode={selectedNode}
                                allNodes={nodes}
                                onClose={() => setSelectedNode(null)}
                                onUpdate={updateNodeData}
                            />
                        </div>
                    )}
                    {executionResult && (
                        <div className="absolute bottom-4 right-4 w-96 max-h-96 overflow-y-auto glass-panel p-4 rounded-xl border border-emerald-200 shadow-xl bg-white/90">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-semibold text-emerald-600">Execution Result</h3>
                                <button onClick={() => setExecutionResult(null)} className="text-slate-400 hover:text-slate-600">✕</button>
                            </div>
                            <pre className="text-xs text-slate-600 whitespace-pre-wrap font-mono bg-slate-50 p-2 rounded border border-slate-100">
                                {JSON.stringify(executionResult, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            </div>

            {/* Modals */}
            <VariableManager
                isOpen={isVariableManagerOpen}
                onClose={() => setIsVariableManagerOpen(false)}
                variables={variables}
                onUpdate={setVariables}
            />

            <TemplatesModal
                isOpen={isTemplatesModalOpen}
                onClose={() => setIsTemplatesModalOpen(false)}
                onSelectTemplate={handleSelectTemplate}
            />

            <SaveTemplateModal
                isOpen={isSaveTemplateModalOpen}
                onClose={() => setIsSaveTemplateModalOpen(false)}
                workflowId={workflowId}
                initialName={workflowName}
            />

            <VersionHistoryPanel
                isOpen={isVersionHistoryOpen}
                onClose={() => setIsVersionHistoryOpen(false)}
                workflowId={workflowId}
                onRestore={loadWorkflow}
            />

            <AnalyticsDashboard
                isOpen={isAnalyticsOpen}
                onClose={() => setIsAnalyticsOpen(false)}
                workflowId={workflowId}
            />

            {/* ExecutionHistoryModal removed in favor of Panel */}

            <AgentManager
                isOpen={isAgentManagerOpen}
                onClose={() => setIsAgentManagerOpen(false)}
            />

            <ToolManager
                isOpen={isToolManagerOpen}
                onClose={() => setIsToolManagerOpen(false)}
            />

            <KnowledgeBaseManager
                isOpen={isKbManagerOpen}
                onClose={() => setIsKbManagerOpen(false)}
            />

            <MemoryManager
                isOpen={isMemoryManagerOpen}
                onClose={() => setIsMemoryManagerOpen(false)}
            />

            {/* History Panel */}
            {
                isHistoryOpen && workflowId && (
                    <ExecutionHistoryPanel
                        workflowId={workflowId}
                        onClose={() => setIsHistoryOpen(false)}
                        onReplay={handleReplay}
                        onResume={handleResume}
                    />
                )}

            {/* Trigger Manager Panel */}
            {isTriggerManagerOpen && workflowId && (
                <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-2xl border-l border-slate-200 z-20">
                    <TriggerManager workflowId={workflowId} />
                </div>
            )}
        </div >
    );
};

export default function WorkflowCanvas(props: WorkflowCanvasProps) {
    return (
        <ReactFlowProvider>
            <WorkflowCanvasContent {...props} />
        </ReactFlowProvider>
    );
}
