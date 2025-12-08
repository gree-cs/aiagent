import { NodeTypeConfig, StepType } from '@/types/workflow';

/**
 * 节点类型配置
 * 定义了每种节点的样式、图标、配置等信息
 */
export const NODE_TYPE_CONFIGS: Record<StepType, NodeTypeConfig> = {
  LLM: {
    type: 'LLM',
    label: 'LLM 生成',
    description: '使用大语言模型生成文本内容',
    icon: 'brain',
    color: 'blue',
    backgroundColor: 'from-blue-600 to-blue-700',
    category: 'ai',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    }
  },

  MEMORY: {
    type: 'MEMORY',
    label: 'Agent Memory',
    description: 'Store or retrieve long-term memory',
    icon: 'brain',
    color: 'pink',
    backgroundColor: 'from-pink-500 to-rose-500',
    category: 'data',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    }
  },

  HTTP_REQUEST: {
    type: 'HTTP_REQUEST',
    label: 'HTTP 请求',
    description: '发送 HTTP 请求到外部 API',
    icon: 'globe',
    color: 'green',
    backgroundColor: 'from-green-600 to-green-700',
    category: 'external',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    }
  },

  CONDITION: {
    type: 'CONDITION',
    label: 'IF 条件',
    description: '根据条件执行不同的分支',
    icon: 'git-branch',
    color: 'purple',
    backgroundColor: 'from-purple-600 to-purple-700',
    category: 'logic',
    configurable: true,
    hasMultipleOutputs: true,
    handleConfig: {
      targets: 1,
      sources: 2,
      sourcePositions: ['25%', '75%']
    }
  },

  LOOP: {
    type: 'LOOP',
    label: '循环',
    description: '重复执行一组步骤',
    icon: 'rotate-ccw',
    color: 'orange',
    backgroundColor: 'from-orange-600 to-orange-700',
    category: 'logic',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    }
  },

  MCP_TOOL: {
    type: 'MCP_TOOL',
    label: 'MCP 工具',
    description: '调用 Model Context Protocol 工具',
    icon: 'tool',
    color: 'indigo',
    backgroundColor: 'from-indigo-600 to-indigo-700',
    category: 'external',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    }
  },

  KNOWLEDGE_BASE: {
    type: 'KNOWLEDGE_BASE',
    label: 'KB 查询',
    description: '查询知识库获取上下文',
    icon: 'book-open',
    color: 'purple',
    backgroundColor: 'from-purple-600 to-purple-700',
    category: 'ai',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    }
  },

  WEB_SCRAPER: {
    type: 'WEB_SCRAPER',
    label: 'Web Scraper',
    description: 'Extract content from URL',
    icon: 'globe',
    color: 'blue',
    backgroundColor: 'from-blue-600 to-blue-700',
    category: 'data',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    },
    defaultConfig: {
      url: ''
    }
  },

  SEARCH: {
    type: 'SEARCH',
    label: 'Web Search',
    description: 'Real-time web search results',
    icon: 'globe',
    color: 'purple',
    backgroundColor: 'from-purple-600 to-purple-700',
    category: 'external',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    },
    defaultConfig: {
      query: ''
    }
  },

  APPROVAL: {
    type: 'APPROVAL',
    label: '人工审批',
    description: '暂停工作流等待人工确认',
    icon: 'check-circle',
    color: 'rose',
    backgroundColor: 'from-rose-600 to-rose-700',
    category: 'logic',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    }
  },

  START: {
    type: 'START',
    label: '开始',
    description: '工作流的起始点',
    icon: 'play-circle',
    color: 'emerald',
    backgroundColor: 'from-emerald-600 to-emerald-700',
    category: 'logic',
    configurable: false,
    handleConfig: {
      targets: 0,
      sources: 1
    }
  },

  END: {
    type: 'END',
    label: '结束',
    description: '工作流的结束点',
    icon: 'stop-circle',
    color: 'rose',
    backgroundColor: 'from-rose-600 to-rose-700',
    category: 'logic',
    configurable: false,
    handleConfig: {
      targets: 1,
      sources: 0
    }
  },

  SUB_WORKFLOW: {
    type: 'SUB_WORKFLOW',
    label: '子工作流',
    description: '调用另一个工作流作为步骤',
    icon: 'workflow',
    color: 'indigo',
    backgroundColor: 'from-indigo-600 to-indigo-700',
    category: 'logic',
    configurable: true,
    handleConfig: {
      targets: 1,
      sources: 1
    }
  }
};

/**
 * 获取节点类型配置
 */
export const getNodeTypeConfig = (type: StepType): NodeTypeConfig => {
  return NODE_TYPE_CONFIGS[type];
};

/**
 * 获取所有节点类型配置
 */
export const getAllNodeTypeConfigs = (): NodeTypeConfig[] => {
  return Object.values(NODE_TYPE_CONFIGS);
};

/**
 * 按分类获取节点类型配置
 */
export const getNodeTypeConfigsByCategory = (category: string): NodeTypeConfig[] => {
  return Object.values(NODE_TYPE_CONFIGS).filter(config => config.category === category);
};

/**
 * 获取节点类型的默认配置
 */
export const getDefaultNodeConfig = (type: StepType): any => {
  switch (type) {
    case 'LLM':
      return {
        prompt: '',
        model: 'gemini',
        temperature: 0.7,
        maxTokens: 1000
      };

    case 'HTTP_REQUEST':
      return {
        url: '',
        method: 'GET',
        headers: {},
        body: null
      };

    case 'MEMORY':
      return {
        action: 'READ',
        limit: 5
      };

    case 'CONDITION':
      return {
        condition: '',
        trueBranch: [],
        falseBranch: []
      };

    case 'LOOP':
      return {
        loopType: 'while',
        condition: '',
        loopVariable: '',
        maxIterations: 100,
        loopBody: []
      };

    case 'MCP_TOOL':
      return {
        server: '',
        tool: '',
        args: {}
      };

    case 'KNOWLEDGE_BASE':
      return {
        knowledgeBaseId: '',
        query: '',
        topK: 5
      };

    case 'APPROVAL':
      return {
        message: 'Please review this step.',
        approver: ''
      };

    case 'SUB_WORKFLOW':
      return {
        workflowId: '',
        inputMappings: {},
        outputMappings: {}
      };

    case 'SEARCH':
      return {
        query: ''
      };



    case 'START':
      return {};

    case 'END':
      return {};

    default:
      return {};
  }
};

/**
 * 验证节点配置
 */
export const validateNodeConfig = (type: StepType, config: any): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  switch (type) {
    case 'LLM':
      if (!config.prompt || config.prompt.trim() === '') {
        errors.push('LLM 节点需要设置 prompt');
      }
      break;

    case 'HTTP_REQUEST':
      if (!config.url || config.url.trim() === '') {
        errors.push('HTTP 节点需要设置 URL');
      }
      if (!config.method) {
        errors.push('HTTP 节点需要设置请求方法');
      }
      break;

    case 'CONDITION':
      if (!config.condition || config.condition.trim() === '') {
        errors.push('条件节点需要设置条件表达式');
      }
      if (!config.trueBranch || !Array.isArray(config.trueBranch)) {
        errors.push('条件节点需要设置 TRUE 分支');
      }
      if (!config.falseBranch || !Array.isArray(config.falseBranch)) {
        errors.push('条件节点需要设置 FALSE 分支');
      }
      break;

    case 'LOOP':
      if (!config.loopType || !['while', 'forEach', 'for'].includes(config.loopType)) {
        errors.push('循环节点需要设置有效的循环类型');
      }
      if (config.loopType === 'while' && (!config.condition || config.condition.trim() === '')) {
        errors.push('WHILE 循环需要设置循环条件');
      }
      if (config.loopType === 'forEach' && (!config.loopVariable || config.loopVariable.trim() === '')) {
        errors.push('FOR EACH 循环需要设置遍历变量');
      }
      if (!config.loopBody || !Array.isArray(config.loopBody) || config.loopBody.length === 0) {
        errors.push('循环节点需要设置循环体步骤');
      }
      break;

    case 'MCP_TOOL':
      if (!config.server || config.server.trim() === '') {
        errors.push('MCP 工具节点需要设置服务器地址');
      }
      if (!config.tool || config.tool.trim() === '') {
        errors.push('MCP 工具节点需要设置工具名称');
      }
      break;

    case 'KNOWLEDGE_BASE':
      if (!config.knowledgeBaseId || config.knowledgeBaseId.trim() === '') {
        errors.push('需要选择知识库');
      }
      if (!config.query || config.query.trim() === '') {
        errors.push('需要输入查询内容');
      }
      break;

    case 'APPROVAL':
      if (!config.message || config.message.trim() === '') {
        errors.push('审批节点需要设置提示信息');
      }
      break;

    case 'SUB_WORKFLOW':
      if (!config.workflowId || config.workflowId.trim() === '') {
        errors.push('子工作流节点需要选择目标工作流');
      }
      break;

    case 'SEARCH':
      if (!config.query || config.query.trim() === '') {
        errors.push('Search node requires a query');
      }
      break;

    case 'START':
    case 'END':
      break;
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * 生成节点 ID
 */
export const generateNodeId = (type: StepType): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

/**
 * 创建新节点
 */
export const createNewNode = (
  type: StepType,
  position: { x: number; y: number },
  label?: string
) => {
  const config = getNodeTypeConfig(type);
  const defaultConfig = getDefaultNodeConfig(type);

  return {
    id: generateNodeId(type),
    type: config.type === 'CONDITION' ? 'conditional' : config.type === 'LOOP' ? 'loop' : config.type === 'APPROVAL' ? 'approval' : config.type === 'SUB_WORKFLOW' ? 'subWorkflow' : config.type === 'KNOWLEDGE_BASE' ? 'knowledgeBase' : config.type === 'MEMORY' ? 'memory' : config.type === 'WEB_SCRAPER' ? 'webScraper' : config.type === 'SEARCH' ? 'search' : 'standard',
    position,
    data: {
      label: label || config.label,
      type: config.type,
      config: defaultConfig,
      ...defaultConfig
    },
    style: {
      width: 200,
      background: 'transparent'
    }
  };
};

/**
 * 提取变量引用
 */
export const extractVariableReferences = (text: string): string[] => {
  const variablePattern = /\{\{([^}]+)\}\}/g;
  const references: string[] = [];
  let match;

  while ((match = variablePattern.exec(text)) !== null) {
    references.push(match[1].trim());
  }

  return references;
};

/**
 * 替换变量引用
 */
export const replaceVariableReferences = (
  text: string,
  variables: Record<string, any>
): string => {
  return text.replace(/\{\{([^}]+)\}\}/g, (match, varName) => {
    const trimmedName = varName.trim();
    const value = variables[trimmedName];
    return value !== undefined ? String(value) : match;
  });
};

/**
 * 检查循环引用
 */
export const checkCircularReference = (
  nodeId: string,
  connections: Array<{ source: string; target: string }>,
  visited: Set<string> = new Set()
): boolean => {
  if (visited.has(nodeId)) {
    return true;
  }

  visited.add(nodeId);

  const outgoingConnections = connections.filter(conn => conn.source === nodeId);

  for (const conn of outgoingConnections) {
    if (checkCircularReference(conn.target, connections, new Set(visited))) {
      return true;
    }
  }

  return false;
};