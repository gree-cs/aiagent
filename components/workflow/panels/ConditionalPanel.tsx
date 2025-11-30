import React, { useState, useEffect, useRef } from 'react';
import { Save, Play, Plus, Trash2, AlertCircle } from 'lucide-react';
import { Node } from 'reactflow';
import VariableSelector from '../VariableSelector';

interface ConditionalNodeData {
  condition: string;
  trueBranch: string[];
  falseBranch: string[];
}

interface ConditionalPanelProps {
  nodeData: ConditionalNodeData;
  nodeId: string;
  allNodes: Node[];
  availableNodes: Array<{ id: string; label: string; type: string }>;
  onUpdate: (data: ConditionalNodeData) => void;
  onTestCondition?: (condition: string) => Promise<boolean>;
}

const ConditionalPanel: React.FC<ConditionalPanelProps> = ({
  nodeData,
  nodeId,
  allNodes,
  availableNodes,
  onUpdate,
  onTestCondition
}) => {
  const [condition, setCondition] = useState(nodeData.condition || '');
  const [trueBranch, setTrueBranch] = useState<string[]>(nodeData.trueBranch || []);
  const [falseBranch, setFalseBranch] = useState<string[]>(nodeData.falseBranch || []);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<boolean | null>(null);
  const [testError, setTestError] = useState<string>('');
  const conditionTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    onUpdate({
      condition,
      trueBranch,
      falseBranch
    });
  }, [condition, trueBranch, falseBranch, onUpdate]);

  const handleTestCondition = async () => {
    if (!condition.trim()) {
      setTestError('请输入条件表达式');
      return;
    }

    if (!onTestCondition) {
      setTestError('条件测试功能不可用');
      return;
    }

    setIsTesting(true);
    setTestError('');
    try {
      const result = await onTestCondition(condition);
      setTestResult(result);
    } catch (error) {
      setTestError(error instanceof Error ? error.message : '测试失败');
      setTestResult(null);
    } finally {
      setIsTesting(false);
    }
  };

  const addToBranch = (branch: 'true' | 'false', nodeId: string) => {
    if (branch === 'true') {
      if (!trueBranch.includes(nodeId)) {
        setTrueBranch([...trueBranch, nodeId]);
      }
    } else {
      if (!falseBranch.includes(nodeId)) {
        setFalseBranch([...falseBranch, nodeId]);
      }
    }
  };

  const removeFromBranch = (branch: 'true' | 'false', nodeId: string) => {
    if (branch === 'true') {
      setTrueBranch(trueBranch.filter(id => id !== nodeId));
    } else {
      setFalseBranch(falseBranch.filter(id => id !== nodeId));
    }
  };

  const getNodeById = (nodeId: string) => {
    return availableNodes.find(node => node.id === nodeId);
  };

  const getAvailableNodesForBranch = (branch: 'true' | 'false') => {
    const currentBranch = branch === 'true' ? trueBranch : falseBranch;
    return availableNodes.filter(node => !currentBranch.includes(node.id));
  };

  return (
    <div className="p-4 space-y-6">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">IF 条件配置</h3>
        <div className="flex items-center space-x-2 text-xs text-slate-500">
          <AlertCircle className="w-4 h-4" />
          <span>支持变量引用 {'{{variable}}'}</span>
        </div>
      </div>

      {/* 条件表达式 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-700">
            条件表达式
          </label>
          <VariableSelector
            currentNodeId={nodeId}
            allNodes={allNodes}
            onSelect={(variable) => {
              const textarea = conditionTextareaRef.current;
              if (textarea) {
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const text = condition;
                const newText = text.substring(0, start) + variable + text.substring(end);
                setCondition(newText);
                setTimeout(() => {
                  textarea.focus();
                  const newPosition = start + variable.length;
                  textarea.setSelectionRange(newPosition, newPosition);
                }, 0);
              }
            }}
          />
        </div>
        <div className="space-y-2">
          <textarea
            ref={conditionTextareaRef}
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            placeholder="例如: {{step1_result}} == 'success' 或 {{count}} > 5"
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-slate-900 placeholder-slate-400"
            rows={3}
          />

          {/* Variable reference help */}
          <div className="p-2 bg-purple-50 border border-purple-200 rounded text-xs">
            <p className="font-semibold text-purple-700 mb-1">💡 Variable References</p>
            <p className="text-slate-600">
              Use <code className="px-1 py-0.5 bg-white border border-slate-200 rounded text-purple-600">{'{{'} stepId_response {'}}'}</code> to reference previous node outputs
            </p>
          </div>

          {/* 条件示例 */}
          <div className="text-xs text-slate-500 space-y-1">
            <div className="font-semibold">支持的比较操作:</div>
            <div>• == (等于) • != (不等于) • &gt; (大于) • &lt; (小于)</div>
            <div>• &gt;= (大于等于) • &lt;= (小于等于) • contains (包含)</div>
            <div>• empty (空值检查) • null (空值检查)</div>
          </div>
        </div>

        {/* 测试按钮 */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleTestCondition}
            disabled={isTesting || !condition.trim()}
            className="flex items-center space-x-2 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-sm"
          >
            <Play className="w-4 h-4" />
            <span>{isTesting ? '测试中...' : '测试条件'}</span>
          </button>

          {/* 测试结果 */}
          {testResult !== null && (
            <span className={`text-sm font-medium ${testResult ? 'text-green-600' : 'text-red-600'
              }`}>
              条件结果: {testResult ? 'TRUE' : 'FALSE'}
            </span>
          )}

          {testError && (
            <span className="text-sm text-red-600">{testError}</span>
          )}
        </div>
      </div>

      {/* TRUE 分支 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-700">
            TRUE 分支 (条件为真时执行)
          </label>
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
        </div>

        {/* 已选节点 */}
        <div className="space-y-2">
          {trueBranch.length === 0 ? (
            <div className="text-sm text-slate-500 italic">没有选择节点</div>
          ) : (
            trueBranch.map(nodeId => {
              const node = getNodeById(nodeId);
              return (
                <div key={nodeId} className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-sm font-medium text-slate-900">{node?.label || nodeId}</span>
                    <span className="text-xs text-slate-500">({node?.type})</span>
                  </div>
                  <button
                    onClick={() => removeFromBranch('true', nodeId)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* 添加节点 */}
        <div className="flex items-center space-x-2">
          <select
            className="flex-1 px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white text-slate-900"
            value=""
            onChange={(e) => {
              if (e.target.value) {
                addToBranch('true', e.target.value);
              }
            }}
          >
            <option value="">添加节点到 TRUE 分支...</option>
            {getAvailableNodesForBranch('true').map(node => (
              <option key={node.id} value={node.id}>
                {node.label} ({node.type})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* FALSE 分支 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-700">
            FALSE 分支 (条件为假时执行)
          </label>
          <div className="w-2 h-2 bg-red-400 rounded-full"></div>
        </div>

        {/* 已选节点 */}
        <div className="space-y-2">
          {falseBranch.length === 0 ? (
            <div className="text-sm text-slate-500 italic">没有选择节点</div>
          ) : (
            falseBranch.map(nodeId => {
              const node = getNodeById(nodeId);
              return (
                <div key={nodeId} className="flex items-center justify-between p-2 bg-red-50 border border-red-200 rounded">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                    <span className="text-sm font-medium text-slate-900">{node?.label || nodeId}</span>
                    <span className="text-xs text-slate-500">({node?.type})</span>
                  </div>
                  <button
                    onClick={() => removeFromBranch('false', nodeId)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* 添加节点 */}
        <div className="flex items-center space-x-2">
          <select
            className="flex-1 px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white text-slate-900"
            value=""
            onChange={(e) => {
              if (e.target.value) {
                addToBranch('false', e.target.value);
              }
            }}
          >
            <option value="">添加节点到 FALSE 分支...</option>
            {getAvailableNodesForBranch('false').map(node => (
              <option key={node.id} value={node.id}>
                {node.label} ({node.type})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 保存按钮 */}
      <div className="flex justify-end pt-4 border-t border-slate-200">
        <button
          onClick={() => onUpdate({ condition, trueBranch, falseBranch })}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 shadow-sm"
        >
          <Save className="w-4 h-4" />
          <span>保存配置</span>
        </button>
      </div>
    </div>
  );
};

export default ConditionalPanel;