'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { MoreHorizontal, Clock, CheckSquare } from 'lucide-react';
import { SkillData } from '@/lib/types';
import { useSkillStore } from '@/lib/store';

const SkillNode = ({ data, selected }: NodeProps<SkillData>) => {
    const { categoryColors } = useSkillStore();
    const isSuggestion = data.isAISuggestion;
    const completedMilestones = data.subItems?.filter(item => item.completed).length || 0;
    const totalMilestones = data.subItems?.length || 0;
    const categoryColor = data.category ? categoryColors[data.category] : null;

    // Dynamic styles based on node type
    const baseClasses = "relative w-48 h-auto min-h-[8rem] rounded-2xl transition-all duration-300 group";

    const typeClasses = isSuggestion
        ? "bg-secondary/20 border-2 border-dashed border-secondary backdrop-blur-sm hover:bg-secondary/30 hover:scale-105"
        : "bg-surface border-2 border-success/50 hover:border-success shadow-lg shadow-black/40 hover:-translate-y-1 hover:shadow-cyan-500/20 hover:scale-105";

    const selectedClasses = selected
        ? "ring-2 ring-primary ring-offset-2 ring-offset-deep-space !border-primary scale-105"
        : "";

    const categoryBorderStyle = categoryColor && !isSuggestion
        ? { borderLeft: `4px solid ${categoryColor}` }
        : {};

    return (
        <div className={`${baseClasses} ${typeClasses} ${selectedClasses}`} style={categoryBorderStyle}>
            {/* Handles */}
            <Handle type="target" position={Position.Top} className="!bg-text-secondary !w-3 !h-3" />
            <Handle type="source" position={Position.Bottom} className="!bg-text-secondary !w-3 !h-3" />

            {/* Content Container */}
            <div className="p-4 h-full flex flex-col justify-between gap-2">

                {/* Header */}
                <div className="flex justify-between items-start">
                    <div className="flex-1 mr-2">
                        <h3 className="font-bold text-sm text-text-primary leading-tight break-words">
                            {data.title}
                        </h3>
                        {data.category && (
                            <span className="text-[10px] uppercase tracking-wider text-text-secondary font-semibold">
                                {data.category}
                            </span>
                        )}
                    </div>

                    {/* Menu / Action (Visible on hover) */}
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded">
                        <MoreHorizontal size={14} className="text-text-secondary" />
                    </button>
                </div>

                {/* Footer / Progress */}
                <div className="space-y-2">
                    {/* Progress Bar */}
                    {!isSuggestion && (
                        <div className="w-full h-1.5 bg-surface-border rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-success to-primary transition-all duration-1000 ease-out"
                                style={{ width: `${data.progress}%` }}
                            />
                        </div>
                    )}

                    {/* Metadata Badges */}
                    <div className="flex justify-between items-center gap-2 text-[10px] text-text-secondary">
                        {isSuggestion ? (
                            <span className="flex items-center gap-1 text-secondary font-medium animate-pulse">
                                AI Suggestion
                            </span>
                        ) : (
                            <span className="flex-shrink-0">{data.mastery.toUpperCase()}</span>
                        )}

                        <div className="flex items-center gap-2">
                            {/* Hours Badge */}
                            {!isSuggestion && data.hoursSpent && data.hoursSpent > 0 && (
                                <span className="flex items-center gap-1 bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                                    <Clock size={10} />
                                    {data.hoursSpent}h
                                </span>
                            )}

                            {/* Milestones Badge */}
                            {!isSuggestion && totalMilestones > 0 && (
                                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${completedMilestones === totalMilestones
                                    ? 'bg-success/20 text-success'
                                    : 'bg-surface-border text-text-secondary'
                                    }`}>
                                    <CheckSquare size={10} />
                                    {completedMilestones}/{totalMilestones}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Hover Action Overlay for Suggestions */}
            {isSuggestion && (
                <div className="absolute inset-x-0 bottom-[-40px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex justify-center">
                    <button className="bg-primary text-white text-xs px-3 py-1.5 rounded-full shadow-lg font-medium hover:bg-primary/90">
                        Start Learning
                    </button>
                </div>
            )}
        </div>
    );
};

export default memo(SkillNode);
