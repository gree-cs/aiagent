import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { ArrowRight, GitBranch, X, CheckCircle, AlertCircle, Play, CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';

interface ConditionalNodeData {
  label: string;
  condition: string;
  trueBranch: string[];
  falseBranch: string[];
  executionResult?: {
    status: 'COMPLETED' | 'FAILED' | 'SKIPPED' | 'RUNNING';
    output?: any;
    error?: string;
  };
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

export const ConditionalNode: React.FC<NodeProps<ConditionalNodeData>> = ({
  id,
  data,
  selected
}) => {
  const [showResult, setShowResult] = useState(false);

  const handleEdit = () => {
    data.onEdit?.(id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    data.onDelete?.(id);
  };

  return (
    <div
      className={`relative bg-white/90 backdrop-blur-sm rounded-xl shadow-sm border-2 transition-all duration-200
        ${data.executionResult?.status === 'RUNNING' ? 'border-blue-500 ring-2 ring-blue-200 shadow-lg shadow-blue-500/20' : ''}
        ${data.executionResult?.status === 'COMPLETED' ? 'border-green-500 ring-2 ring-green-200 shadow-lg shadow-green-500/20' : ''}
        ${data.executionResult?.status === 'FAILED' ? 'border-red-500 ring-2 ring-red-200 shadow-lg shadow-red-500/20' : ''}
        ${selected && !data.executionResult?.status
          ? 'border-purple-400 ring-2 ring-purple-200 ring-offset-2 shadow-md'
          : (!data.executionResult?.status ? 'border-purple-200 hover:border-purple-300' : '')
        }
        min-w-[220px] max-w-[280px]
      `}
    >
      {/* Input Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 bg-white border-2 border-slate-400 hover:border-purple-500 transition-colors"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        style={{ top: '50%' }}
        className="w-3 h-3 bg-white border-2 border-slate-400 hover:border-purple-500 transition-colors"
      />
      <Handle
        type="target"
        position={Position.Right}
        id="right"
        style={{ top: '50%' }}
        className="w-3 h-3 bg-white border-2 border-slate-400 hover:border-purple-500 transition-colors"
      />

      {/* 节点头部 */}
      <div className="flex items-center justify-between p-3 border-b border-purple-100 bg-purple-50 rounded-t-xl">
        <div className="flex items-center space-x-2">
          <GitBranch className="w-4 h-4 text-purple-600" />
          <span className="font-semibold text-sm text-purple-900">条件分支 (If/Else)</span>
        </div>
        {selected && (
          <button
            onClick={handleDelete}
            className="p-1 hover:bg-black/5 rounded transition-colors text-purple-400 hover:text-red-500"
            title="删除节点"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* 条件配置 */}
      <div
        className="p-3 cursor-pointer group"
        onClick={handleEdit}
        title="点击编辑条件"
      >
        <div className="text-xs text-slate-500 mb-1 font-medium">条件表达式:</div>
        <div className="text-sm font-mono bg-purple-50/50 border border-purple-100 rounded-lg p-2 truncate text-slate-700 group-hover:border-purple-300 group-hover:bg-purple-50 transition-all">
          {data.condition || '点击设置条件...'}
        </div>
      </div>

      {/* 分支信息 */}
      <div className="p-3 border-t border-purple-100 space-y-2 bg-white/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3 text-green-500" />
            <span className="text-xs text-slate-500">True 分支:</span>
          </div>
          <span className="text-xs font-semibold text-slate-700">
            {data.trueBranch?.length || 0} 步
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <XCircle className="w-3 h-3 text-red-400" />
            <span className="text-xs text-slate-500">False 分支:</span>
          </div>
          <span className="text-xs font-semibold text-slate-700">
            {data.falseBranch?.length || 0} 步
          </span>
        </div>
      </div>

      {/* Execution Result Indicator */}
      {data.executionResult && (
        <div className="px-3 pb-3 border-t border-purple-100 pt-2">
          <div
            className={`
              flex items - center justify - between p - 2 rounded - lg cursor - pointer transition - colors border
              ${data.executionResult.status === 'COMPLETED' ? 'bg-green-50 border-green-100 text-green-700 hover:bg-green-100' :
                data.executionResult.status === 'FAILED' ? 'bg-red-50 border-red-100 text-red-700 hover:bg-red-100' :
                  'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
              }
  `}
            onClick={(e) => {
              e.stopPropagation();
              setShowResult(!showResult);
            }}
          >
            <div className="flex items-center space-x-2">
              {data.executionResult.status === 'COMPLETED' ? <CheckCircle className="w-3 h-3" /> :
                data.executionResult.status === 'FAILED' ? <AlertCircle className="w-3 h-3" /> :
                  <Play className="w-3 h-3" />}
              <span className="text-xs font-semibold">
                {data.executionResult.status === 'COMPLETED' ?
                  (data.executionResult.output?.result ? 'True Branch' : 'False Branch') :
                  data.executionResult.status === 'FAILED' ? 'Failed' : 'Skipped'}
              </span>
            </div>
            <span className="text-[10px] opacity-70">
              {showResult ? 'Hide' : 'Show'}
            </span>
          </div>

          {showResult && (
            <div className="mt-2 text-xs font-mono bg-slate-800 text-slate-200 p-3 rounded-lg overflow-x-auto max-h-32 scrollbar-thin shadow-inner">
              {data.executionResult.error ? (
                <span className="text-red-300">{data.executionResult.error}</span>
              ) : (
                <pre className="whitespace-pre-wrap">
                  {typeof data.executionResult.output === 'object'
                    ? JSON.stringify(data.executionResult.output, null, 2)
                    : String(data.executionResult.output || 'Condition evaluated')}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {/* 输出连接点 - True 分支 */}
      <Handle
        type="source"
        position={Position.Right}
        id="true"
        className="w-3 h-3 bg-green-500 border-2 border-white shadow-sm hover:scale-125 transition-transform"
        title="True 分支"
        style={{ top: '30%', right: '-6px' }}
      />

      {/* 输出连接点 - False 分支 */}
      <Handle
        type="source"
        position={Position.Right}
        id="false"
        className="w-3 h-3 bg-red-500 border-2 border-white shadow-sm hover:scale-125 transition-transform"
        title="False 分支"
        style={{ top: '70%', right: '-6px' }}
      />

      {/* 输出连接点 - 下一步 (合并后) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="next"
        className="w-3 h-3 bg-white border-2 border-slate-400 hover:border-purple-500 transition-colors"
        title="下一步 (Next Step)"
      />

      {/* 选中时的边框光效 */}
      {selected && (
        <div className="absolute inset-0 rounded-xl border-2 border-purple-400 pointer-events-none" />
      )}
    </div>
  );
};