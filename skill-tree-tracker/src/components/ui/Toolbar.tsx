'use client';

import { Plus, Search, Filter, Maximize, Grid, Share2, Settings, Sparkles } from 'lucide-react';
import { useReactFlow } from 'reactflow';
import { useSkillStore } from '@/lib/store';
import { SkillNode, MasteryLevel } from '@/lib/types';
import { useState } from 'react';

interface ToolbarButtonProps {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    active?: boolean;
    loading?: boolean;
}

function ToolbarButton({ icon, label, onClick, active, loading }: ToolbarButtonProps) {
    return (
        <div className="relative group">
            <button
                onClick={onClick}
                disabled={loading}
                className={`p-3 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${active
                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                    : 'text-text-secondary hover:text-white hover:bg-surface-border'
                    } ${loading ? 'animate-pulse' : ''}`}
            >
                {icon}
            </button>
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2 py-1 bg-surface-border border border-white/10 rounded-md text-xs text-text-primary opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                {label}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 -ml-1 w-2 h-2 bg-surface-border border-l border-b border-white/10 rotate-45 transform" />
            </div>
        </div>
    );
}

export function Toolbar() {
    const { fitView } = useReactFlow();
    const { addNode, toggleGrid, showGrid, nodes, selectedNodeId } = useSkillStore();
    const [isGenerating, setIsGenerating] = useState(false);

    const handleAddNode = () => {
        const id = Math.random().toString(36).substr(2, 9);
        const newNode: SkillNode = {
            id,
            type: 'skill',
            position: { x: Math.random() * 500, y: Math.random() * 500 },
            data: {
                title: 'New Skill',
                category: 'Uncategorized',
                mastery: 'beginner' as MasteryLevel,
                progress: 0,
                createdAt: new Date().toISOString(),
                lastUpdated: new Date().toISOString(),
                subSkills: [],
            },
        };
        addNode(newNode);
    };

    const handleAISuggest = async () => {
        setIsGenerating(true);
        try {
            console.log('Starting AI suggestion generation...');

            // Find selected node context
            const focusNode = selectedNodeId ? nodes.find(n => n.id === selectedNodeId) : null;

            const response = await fetch('/api/suggest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nodes,
                    focusNode: focusNode ? focusNode.data : null
                }),
            });

            console.log('Response status:', response.status);
            console.log('Response ok:', response.ok);

            const responseData = await response.json();
            console.log('Response data:', responseData);

            if (!response.ok) {
                throw new Error(responseData.error || responseData.details || 'Failed to generate suggestions');
            }

            const { suggestions } = responseData;
            console.log('Suggestions received:', suggestions);

            if (!suggestions || suggestions.length === 0) {
                throw new Error('No suggestions returned from API');
            }

            // Add suggested nodes to canvas
            suggestions.forEach((suggestion: any, index: number) => {
                const newNode: SkillNode = {
                    id: Math.random().toString(36).substr(2, 9),
                    type: 'skill',
                    position: {
                        x: 400 + (index * 250),
                        y: 300 + (Math.random() * 100 - 50),
                    },
                    data: {
                        title: suggestion.title,
                        category: suggestion.category,
                        mastery: 'beginner',
                        progress: 0,
                        isAISuggestion: true,
                        createdAt: new Date().toISOString(),
                        lastUpdated: new Date().toISOString(),
                        subSkills: [],
                        // Map sub-items and resources from AI response
                        subItems: suggestion.subItems?.map((item: any) => ({
                            id: Math.random().toString(36).substr(2, 9),
                            text: item.text,
                            completed: false,
                            createdAt: new Date().toISOString(),
                            resources: item.resources || []
                        })) || [],
                        resources: suggestion.resources || []
                    },
                };
                addNode(newNode);
            });

            console.log('Successfully added suggestion nodes');
        } catch (error: any) {
            console.error('AI suggestion error details:', error);
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
            alert(`Failed to generate AI suggestions.\n\nError: ${error.message}\n\nCheck the browser console (F12) for more details.`);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <aside className="fixed left-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 p-2 glass rounded-full z-40 border border-white/5">
            <ToolbarButton icon={<Plus size={20} />} label="Add Node" onClick={handleAddNode} />
            <ToolbarButton
                icon={<Sparkles size={20} />}
                label="AI Suggest"
                onClick={handleAISuggest}
                loading={isGenerating}
            />
            <ToolbarButton icon={<Search size={20} />} label="Search Tree" />
            <ToolbarButton icon={<Filter size={20} />} label="Filter View" />
            <div className="h-px w-8 bg-white/10 mx-auto" />
            <ToolbarButton icon={<Maximize size={20} />} label="Fit to Screen" onClick={() => fitView({ duration: 800 })} />
            <ToolbarButton icon={<Grid size={20} />} label="Toggle Grid" onClick={toggleGrid} active={showGrid} />
            <div className="h-px w-8 bg-white/10 mx-auto" />
            <ToolbarButton icon={<Share2 size={20} />} label="Export/Share" />
            <ToolbarButton icon={<Settings size={20} />} label="Settings" />
        </aside>
    );
}
