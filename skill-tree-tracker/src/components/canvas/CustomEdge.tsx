'use client';

import { BaseEdge, EdgeProps, getBezierPath } from 'reactflow';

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
}: EdgeProps) {
    const [edgePath] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    return (
        <>
            <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
            <g>
                <path
                    d={edgePath}
                    fill="none"
                    stroke="url(#edge-gradient)"
                    strokeWidth={2}
                    className="animate-pulse opacity-50"
                />
                <defs>
                    <linearGradient id="edge-gradient">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                </defs>
            </g>
        </>
    );
}
