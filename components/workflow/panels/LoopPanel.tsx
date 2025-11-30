import React, { useState, useEffect, useRef } from 'react';
import { Save, RotateCcw, Plus, Trash2, AlertCircle, Play } from 'lucide-react';
import { Node } from 'reactflow';
import VariableSelector from '../VariableSelector';

interface LoopNodeData {
  loopType: 'while' | 'forEach' | 'for';
  condition?: string;
  loopVariable?: string;
  maxIterations?: number;
  loopBody: string[];
}

interface LoopPanelProps {
  nodeData: LoopNodeData;
  nodeId: string;
  allNodes: Node[];
  availableNodes: Array<{ id: string; label: string; type: string }>;
  onUpdate: (data: LoopNodeData) => void;
  onTestLoop?: (data: LoopNodeData) => Promise<void>;
}

const LoopPanel: React.FC<LoopPanelProps> = ({
  nodeData,
  nodeId,
  allNodes,
  availableNodes,
  onUpdate,
  onTestLoop
}) => {
  const [loopType, setLoopType] = useState<'while' | 'forEach' | 'for'>(nodeData.loopType || 'while');
  const [condition, setCondition] = useState(nodeData.condition || '');
  const [loopVariable, setLoopVariable] = useState(nodeData.loopVariable || '');
  const [maxIterations, setMaxIterations] = useState(nodeData.maxIterations || 100);
  const [loopBody, setLoopBody] = useState<string[]>(nodeData.loopBody || []);
  const [isTesting, setIsTesting] = useState(false);
  const [testError, setTestError] = useState<string>('');
  const conditionInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onUpdate({
      loopType,
      condition: loopType !== 'forEach' ? condition : undefined,
      loopVariable: loopType === 'forEach' ? loopVariable : loopType === 'for' ? loopVariable : undefined,
      maxIterations: maxIterations > 0 ? maxIterations : undefined,
      loopBody
    });
  }, [loopType, condition, loopVariable, maxIterations, loopBody, onUpdate]);

  const handleTestLoop = async () => {
    if (!onTestLoop) {
      setTestError('循环测试功能不可用');
      return;
    }

    setIsTesting(true);
    setTestError('');
    try {
      await onTestLoop({
        loopType,
        condition: loopType !== 'forEach' ? condition : undefined,
        loopVariable,
        maxIterations,
        loopBody
      });
    } catch (error) {
      setTestError(error instanceof Error ? error.message : '测试失败');
    } finally {
      setIsTesting(false);
    }
  };

  const addToLoopBody = (nodeId: string) => {
    if (!loopBody.includes(nodeId)) {
      setLoopBody([...loopBody, nodeId]);
    }
  };

  const removeFromLoopBody = (nodeId: string) => {
    setLoopBody(loopBody.filter(id => id !== nodeId));
  };

  const moveInLoopBody = (nodeId: string, direction: 'up' | 'down') => {
    const index = loopBody.indexOf(nodeId);
    if (index === -1) return;

    const newLoopBody = [...loopBody];
    if (direction === 'up' && index > 0) {
      [newLoopBody[index - 1], newLoopBody[index]] = [newLoopBody[index], newLoopBody[index - 1]];
    } else if (direction === 'down' && index < loopBody.length - 1) {
      [newLoopBody[index], newLoopBody[index + 1]] = [newLoopBody[index + 1], newLoopBody[index]];
    }
    setLoopBody(newLoopBody);
  };

  const getNodeById = (nodeId: string) => {
    return availableNodes.find(node => node.id === nodeId);
  };

  const getLoopTypeDescription = (type: string) => {
    switch (type) {
      case 'while':
        return '当条件为真时重复执行循环体';
      case 'forEach':
        return '遍历集合中的每个元素并执行循环体';
      case 'for':
        return '执行指定次数的循环';
      default:
        return '';
    }
  };

  const getLoopTypeColor = (type: string) => {
    switch (type) {
      case 'while':
        return 'orange';
      case 'forEach':
        return 'blue';
      case 'for':
        return 'green';
      default:
        return 'gray';
    }
  };

  return (
    <div className="p-4 space-y-6">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">循环配置</h3>
        <div className="flex items-center space-x-2 text-xs text-slate-500">
          <AlertCircle className="w-4 h-4" />
          <span>支持变量引用 {'{{variable}}'}</span>
        </div>
      </div>

      {/* 循环类型选择 */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">
          循环类型
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(['while', 'forEach', 'for'] as const).map(type => (
            <button
              key={type}
              onClick={() => setLoopType(type)}
              className={`
                p-3 rounded-lg border-2 transition-all
                ${loopType === type
                  ? `border-${getLoopTypeColor(type)}-500 bg-${getLoopTypeColor(type)}-50 text-${getLoopTypeColor(type)}-700`
                  : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                }
              `}
            >
              <div className="text-sm font-medium">
                {type === 'while' ? 'WHILE' : type === 'forEach' ? 'FOR EACH' : 'FOR'}
              </div>
              <div className="text-xs mt-1 text-slate-500">
                {type === 'while' ? '条件循环' : type === 'forEach' ? '遍历循环' : '计数循环'}
              </div>
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500 mt-1">
          {getLoopTypeDescription(loopType)}
        </div>
      </div>

      {/* 循环条件/变量配置 */}
      {(loopType === 'while' || loopType === 'for') && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-slate-700">
              {loopType === 'while' ? '循环条件' : '循环次数'}
            </label>
            <VariableSelector
              currentNodeId={nodeId}
              allNodes={allNodes}
              onSelect={(variable) => {
                const input = conditionInputRef.current;
                if (input) {
                  const start = input.selectionStart || 0;
                  const end = input.selectionEnd || 0;
                  const text = condition;
                  const newText = text.substring(0, start) + variable + text.substring(end);
                  setCondition(newText);
                  setTimeout(() => {
                    input.focus();
                    const newPosition = start + variable.length;
                    input.setSelectionRange(newPosition, newPosition);
                  }, 0);
                }
              }}
            />
          </div>
          <input
            ref={conditionInputRef}
            type="text"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            placeholder={loopType === 'while'
              ? "例如: {{count}} < 10 或 {{status}} == 'running'"
              : "例如: 10 或 {{max_count}}"
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-900 placeholder-slate-400"
          />

          {/* Variable reference help */}
          <div className="p-2 bg-orange-50 border border-orange-200 rounded text-xs">
            <p className="font-semibold text-orange-700 mb-1">💡 Variable References</p>
            <p className="text-slate-600">
              Use <code className="px-1 py-0.5 bg-white border border-slate-200 rounded text-orange-600">{'{{'} stepId_response {'}}'}</code> to reference previous node outputs
            </p>
          </div>

          {loopType === 'while' && (
            <div className="text-xs text-slate-500">
              条件为真时继续循环，为假时退出循环
            </div>
          )}
        </div>
      )}

      {/* FOR EACH 变量配置 */}
      {loopType === 'forEach' && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            遍历变量
          </label>
          <input
            type="text"
            value={loopVariable}
            onChange={(e) => setLoopVariable(e.target.value)}
            placeholder="例如: items 或 results"
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-900 placeholder-slate-400"
          />
          <div className="text-xs text-slate-500">
            从执行上下文中获取指定名称的数组或集合进行遍历
          </div>
        </div>
      )}

      {/* 最大迭代次数 */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">
          最大迭代次数
        </label>
        <input
          type="number"
          value={maxIterations}
          onChange={(e) => setMaxIterations(parseInt(e.target.value) || 0)}
          min="1"
          max="10000"
          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-900"
        />
        <div className="text-xs text-slate-500">
          防止无限循环的安全限制，建议设置为合理的数值
        </div>
      </div>

      {/* 循环体 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-700">
            循环体 ({loopBody.length} 个步骤)
          </label>
          <RotateCcw className="w-4 h-4 text-slate-500" />
        </div>

        {/* 循环体步骤列表 */}
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {loopBody.length === 0 ? (
            <div className="text-sm text-slate-500 italic text-center py-4">
              循环体为空，请添加要执行的步骤
            </div>
          ) : (
            loopBody.map((nodeId, index) => {
              const node = getNodeById(nodeId);
              return (
                <div key={nodeId} className="flex items-center space-x-2 p-2 bg-slate-50 border border-slate-200 rounded">
                  <div className="flex items-center space-x-2 flex-1">
                    <span className="text-xs font-mono text-slate-500 w-6">
                      {index + 1}.
                    </span>
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span className="text-sm font-medium text-slate-900">{node?.label || nodeId}</span>
                    <span className="text-xs text-slate-500">({node?.type})</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => moveInLoopBody(nodeId, 'up')}
                      disabled={index === 0}
                      className="p-1 text-slate-500 hover:bg-slate-200 rounded disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      onClick={() => moveInLoopBody(nodeId, 'down')}
                      disabled={index === loopBody.length - 1}
                      className="p-1 text-slate-500 hover:bg-slate-200 rounded disabled:opacity-30"
                    >
                      ↓
                    </button>
                    <button
                      onClick={() => removeFromLoopBody(nodeId)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 添加节点到循环体 */}
        <div className="flex items-center space-x-2">
          <select
            className="flex-1 px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-900"
            value=""
            onChange={(e) => {
              if (e.target.value) {
                addToLoopBody(e.target.value);
              }
            }}
          >
            <option value="">添加步骤到循环体...</option>
            {availableNodes.filter(node => !loopBody.includes(node.id)).map(node => (
              <option key={node.id} value={node.id}>
                {node.label} ({node.type})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 测试按钮 */}
      {onTestLoop && (
        <div className="flex items-center space-x-2 pt-4 border-t border-slate-200">
          <button
            onClick={handleTestLoop}
            disabled={isTesting || loopBody.length === 0}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-sm"
          >
            <Play className="w-4 h-4" />
            <span>{isTesting ? '测试中...' : '测试循环'}</span>
          </button>

          {testError && (
            <span className="text-sm text-red-600">{testError}</span>
          )}
        </div>
      )}

      {/* 保存按钮 */}
      <div className="flex justify-end pt-4 border-t border-slate-200">
        <button
          onClick={() => onUpdate({
            loopType,
            condition: loopType !== 'forEach' ? condition : undefined,
            loopVariable: loopType === 'forEach' ? loopVariable : loopType === 'for' ? loopVariable : undefined,
            maxIterations: maxIterations > 0 ? maxIterations : undefined,
            loopBody
          })}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 shadow-sm"
        >
          <Save className="w-4 h-4" />
          <span>保存配置</span>
        </button>
      </div>
    </div>
  );
};

export default LoopPanel;