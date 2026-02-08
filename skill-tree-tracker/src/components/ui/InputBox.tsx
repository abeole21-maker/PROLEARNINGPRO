'use client';

import { useState } from 'react';
import { Plus, ChevronDown, Split, GripHorizontal } from 'lucide-react';

export function InputBox() {
    const [isFocused, setIsFocused] = useState(false);
    const [value, setValue] = useState('');

    const onDragStart = (event: React.DragEvent, nodeType: string) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.setData('application/skill-title', value);
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <div
            className={`fixed top-24 left-1/2 -translate-x-1/2 w-full max-w-2xl z-40 transition-all duration-300 ${isFocused ? 'scale-105' : 'scale-100'}`}
        >
            <div className="glass-card rounded-2xl p-2 shadow-2xl shadow-black/50 overflow-hidden">
                <textarea
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(value.length > 0)}
                    placeholder="What did you learn today?"
                    className={`w-full bg-transparent text-text-primary text-lg placeholder-text-secondary/50 p-4 outline-none resize-none transition-all duration-300 ${isFocused ? 'h-32' : 'h-14'}`}
                />

                {/* Actions Bar */}
                <div className={`flex items-center justify-between px-4 pb-2 transition-all duration-300 ${isFocused || value.length > 0 ? 'opacity-100 max-h-16' : 'opacity-0 max-h-0 overflow-hidden'}`}>
                    <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-border text-sm text-text-secondary hover:text-white transition-colors">
                            <span className="w-2 h-2 rounded-full bg-success/50" />
                            <span>Mastery</span>
                            <ChevronDown size={14} />
                        </button>
                        <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-border text-sm text-text-secondary hover:text-white transition-colors" title="Split into sub-skills">
                            <Split size={14} />
                            <span>Split</span>
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="text-xs text-text-secondary font-mono">{value.length} chars</span>

                        <div
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white font-medium shadow-lg shadow-primary/20 transition-all ${value.length === 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing hover:scale-105 active:scale-95'}`}
                            draggable={value.length > 0}
                            onDragStart={(event) => onDragStart(event, 'skill')}
                            title="Drag to add to tree"
                        >
                            <GripHorizontal size={18} />
                            <span>Drag to Add</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
