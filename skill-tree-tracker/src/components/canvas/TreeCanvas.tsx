'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import ReactFlow, {
    Background,
    Controls,
    MiniMap,
    Panel,
    ReactFlowProvider,
    useReactFlow,
    ReactFlowInstance,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useSkillStore } from '@/lib/store';
import SkillNode from './SkillNode';
import CustomEdge from './CustomEdge';
import type { SkillNode as SkillNodeType } from '@/lib/types';

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

function TreeCanvasContent() {
    const { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode, showGrid, selectNode } = useSkillStore();
    const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const nodeTypes = useMemo(() => ({
        skill: SkillNode,
    }), []);

    const edgeTypes = useMemo(() => ({
        custom: CustomEdge,
    }), []);

    const onNodeClick = useCallback((_event: React.MouseEvent, node: any) => {
        selectNode(node.id);
    }, [selectNode]);

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const type = event.dataTransfer.getData('application/reactflow');
            const title = event.dataTransfer.getData('application/skill-title');

            if (typeof type === 'undefined' || !type || !rfInstance) {
                return;
            }

            const position = rfInstance.screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            const newNode: SkillNodeType = {
                id: Math.random().toString(36).substr(2, 9),
                type: 'skill',
                position,
                data: {
                    title: title || 'New Skill',
                    mastery: 'beginner',
                    progress: 0,
                    createdAt: new Date().toISOString(),
                    lastUpdated: new Date().toISOString(),
                    category: 'Learned',
                    subSkills: []
                },
            };

            addNode(newNode);
        },
        [rfInstance, addNode],
    );

    if (!isMounted) return <div className="w-full h-full bg-deep-space" />;

    return (
        <div className="w-full h-full bg-deep-space">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeClick={onNodeClick}
                onInit={setRfInstance}
                onDrop={onDrop}
                onDragOver={onDragOver}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                fitView
                minZoom={0.2}
                maxZoom={4}
                defaultEdgeOptions={{ type: 'custom', animated: true, style: { strokeWidth: 2, stroke: '#3b82f6' } }}
                className="touch-none"
            >
                {showGrid && <Background className="bg-deep-space" gap={24} size={1} color="rgba(255, 255, 255, 0.05)" />}
                <Controls className="bg-surface border border-surface-border text-text-primary rounded-lg overflow-hidden shadow-lg" />
                <MiniMap
                    className="bg-surface border border-surface-border rounded-lg overflow-hidden shadow-lg"
                    nodeColor="#3b82f6"
                    maskColor="rgba(10, 10, 15, 0.8)"
                    style={{ height: 120, width: 180 }}
                />
                <Panel position="bottom-left" className="text-text-secondary text-xs opacity-50">
                    PROLEARNPRO v0.1.0
                </Panel>
            </ReactFlow>
        </div>
    );
}

export function TreeCanvas() {
    return (
        <TreeCanvasContent />
    );
}
