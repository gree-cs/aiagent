import React from 'react';
import { BaseEdge, EdgeLabelRenderer, EdgeProps, getBezierPath, useReactFlow } from 'reactflow';

export default function CustomEdge({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
    data,
}: EdgeProps) {
    const { setEdges } = useReactFlow();
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    // Determine edge color based on type
    const edgeType = (data as any)?.edgeType || 'main';
    const getEdgeColor = () => {
        switch (edgeType) {
            case 'true':
                return '#34d399'; // green-400
            case 'false':
                return '#f87171'; // red-400
            case 'loop':
                return '#a78bfa'; // purple-400
            default:
                return '#60a5fa'; // blue-400 (main flow)
        }
    };

    const edgeColor = getEdgeColor();

    const onEdgeClick = (evt: React.MouseEvent) => {
        evt.stopPropagation();
        setEdges((edges) => edges.filter((edge) => edge.id !== id));
    };

    const enhancedStyle = {
        ...style,
        stroke: edgeColor,
        strokeWidth: 2.5,
        filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1))',
    };

    return (
        <>
            <BaseEdge path={edgePath} markerEnd={markerEnd} style={enhancedStyle} />
            <EdgeLabelRenderer>
                <div
                    style={{
                        position: 'absolute',
                        transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                        fontSize: 12,
                        pointerEvents: 'all',
                    }}
                    className="nodrag nopan"
                >
                    <button
                        className="w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs shadow-md transition-colors border border-white/20"
                        onClick={onEdgeClick}
                        aria-label="Delete edge"
                    >
                        ×
                    </button>
                </div>
            </EdgeLabelRenderer>
        </>
    );
}
