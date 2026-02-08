'use client';

import { X, Save, Trash2, Clock, CheckCircle2, Circle, ArrowLeft, Palette, Plus, Square, ExternalLink, CheckSquare, Sparkles, Loader2, PlayCircle, FileText } from 'lucide-react';
import { useSkillStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import { MasteryLevel, SubItem, Resource } from '@/lib/types';
import { AnimatePresence, motion } from 'framer-motion';

export function DetailsPanel() {
    const { nodes, selectedNodeId, selectNode, updateNode, removeNode, categoryColors, setCategoryColor } = useSkillStore();
    const selectedNode = nodes.find((n) => n.id === selectedNodeId);

    // Local state for editing fields
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [progress, setProgress] = useState(0);
    const [mastery, setMastery] = useState<MasteryLevel>('beginner');
    const [hoursSpent, setHoursSpent] = useState(0);
    const [subItems, setSubItems] = useState<SubItem[]>([]);
    const [newSubItemText, setNewSubItemText] = useState('');
    const [isEnriching, setIsEnriching] = useState(false);

    // Sync local state when selection changes
    useEffect(() => {
        if (selectedNode) {
            setTitle(selectedNode.data.title);
            setCategory(selectedNode.data.category || '');
            setProgress(selectedNode.data.progress);
            setMastery(selectedNode.data.mastery);
            setHoursSpent(selectedNode.data.hoursSpent || 0);
            setSubItems(selectedNode.data.subItems || []);
        }
    }, [selectedNodeId, selectedNode]);

    const handleSave = () => {
        if (!selectedNodeId) return;
        updateNode(selectedNodeId, {
            title,
            category,
            progress,
            mastery,
            hoursSpent,
            subItems,
        });
    };

    const handleDelete = () => {
        if (!selectedNodeId) return;
        if (confirm('Are you sure you want to delete this skill?')) {
            removeNode(selectedNodeId);
            selectNode(null);
        }
    };

    const handleAddSubItem = () => {
        if (newSubItemText.trim()) {
            const newItem: SubItem = {
                id: Math.random().toString(36).substr(2, 9),
                text: newSubItemText.trim(),
                completed: false,
                createdAt: new Date().toISOString(),
            };
            setSubItems([...subItems, newItem]);
            setNewSubItemText('');
        }
    };

    const handleToggleSubItem = (id: string) => {
        setSubItems(subItems.map(item =>
            item.id === id ? { ...item, completed: !item.completed } : item
        ));
    };

    const handleDeleteSubItem = (itemId: string) => {
        const updatedSubItems = subItems.filter((item) => item.id !== itemId);
        setSubItems(updatedSubItems);
    };

    const handleEnrich = async () => {
        if (!title || isEnriching || !selectedNodeId) return;
        setIsEnriching(true);
        try {
            const response = await fetch('/api/enrich', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, category }),
            });

            if (!response.ok) throw new Error('Failed to generate plan');

            const data = await response.json();

            // Merge new items with any existing ones
            const newMilestones = data.subItems?.map((item: any) => ({
                id: Math.random().toString(36).substr(2, 9),
                text: item.text,
                completed: false,
                createdAt: new Date().toISOString(),
                resources: item.resources || []
            })) || [];

            const updatedSubItems = [...subItems, ...newMilestones];
            setSubItems(updatedSubItems);

            // Update store immediately
            updateNode(selectedNodeId, {
                subItems: updatedSubItems,
                resources: data.resources || selectedNode?.data.resources || []
            });

        } catch (error) {
            console.error('Enrichment failed:', error);
        } finally {
            setIsEnriching(false);
        }
    };

    const masteryLevels: MasteryLevel[] = ['beginner', 'intermediate', 'advanced', 'expert', 'master'];
    const completedCount = subItems.filter(item => item.completed).length;

    // Safe access to resources for rendering even if selectedNode is undefined during exit
    const resources = selectedNode?.data.resources || [];

    return (
        <AnimatePresence>
            {selectedNodeId && selectedNode && (
                <motion.aside
                    initial={{ x: 400, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 400, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="fixed right-6 top-24 bottom-6 w-96 glass-card rounded-2xl p-6 z-40 overflow-y-auto"
                >
                    <div className="flex justify-between items-start mb-6">
                        <h2 className="text-xl font-bold text-white">Skill Details</h2>
                        <button
                            onClick={() => selectNode(null)}
                            className="p-1 hover:bg-white/10 rounded-full transition-colors text-text-secondary hover:text-white"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {/* Title Input */}
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider text-text-secondary font-semibold">Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full bg-surface-border/50 border border-surface-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary transition-colors"
                            />
                        </div>

                        {/* Category Input */}
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider text-text-secondary font-semibold">Category</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="flex-1 bg-surface-border/50 border border-surface-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary transition-colors"
                                />
                                <div className="relative group">
                                    <input
                                        type="color"
                                        value={category ? (categoryColors[category] || '#3b82f6') : '#3b82f6'}
                                        onChange={(e) => category && setCategoryColor(category, e.target.value)}
                                        disabled={!category}
                                        className="w-12 h-full rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                        title={category ? `Color for ${category}` : 'Enter category first'}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Hours Spent */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-xs uppercase tracking-wider text-text-secondary font-semibold flex items-center gap-2">
                                    <Clock size={14} />
                                    Hours Spent
                                </label>
                                <span className="text-xs text-primary font-mono">{hoursSpent}h</span>
                            </div>
                            <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={hoursSpent}
                                onChange={(e) => setHoursSpent(Number(e.target.value))}
                                className="w-full bg-surface-border/50 border border-surface-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary transition-colors"
                            />
                        </div>

                        {/* Progress */}
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-xs uppercase tracking-wider text-text-secondary font-semibold">Progress</label>
                                <span className="text-xs text-primary font-mono">{progress}%</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={progress}
                                onChange={(e) => setProgress(Number(e.target.value))}
                                className="w-full h-2 bg-surface-border rounded-lg appearance-none cursor-pointer accent-primary"
                            />
                        </div>

                        {/* Mastery */}
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider text-text-secondary font-semibold">Mastery Level</label>
                            <div className="grid grid-cols-1 gap-2">
                                {masteryLevels.map((level) => (
                                    <button
                                        key={level}
                                        onClick={() => setMastery(level)}
                                        className={`px-3 py-2 rounded-lg text-sm capitalize text-left transition-all ${mastery === level
                                            ? 'bg-primary text-white font-medium shadow-lg shadow-primary/20'
                                            : 'bg-surface-border/30 text-text-secondary hover:bg-surface-border hover:text-white'
                                            }`}
                                    >
                                        {level}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Milestones */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-xs uppercase tracking-wider text-text-secondary font-semibold">Milestones</label>
                                {subItems.length > 0 && (
                                    <span className="text-xs text-success font-mono">{completedCount}/{subItems.length}</span>
                                )}
                            </div>

                            <div className="space-y-2 max-h-[22rem] overflow-y-auto pr-1">
                                <AnimatePresence initial={false}>
                                    {subItems.map((item) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="flex items-start gap-2 group bg-surface-border/20 rounded-lg p-2 hover:bg-surface-border/40 transition-colors mb-2">
                                                <button
                                                    onClick={() => handleToggleSubItem(item.id)}
                                                    className="mt-0.5 text-primary hover:text-primary/80 transition-colors flex-shrink-0"
                                                >
                                                    {item.completed ? <CheckSquare size={18} /> : <Square size={18} />}
                                                </button>

                                                <div className="flex-1 min-w-0 flex flex-col gap-1">
                                                    <span className={`text-sm break-words leading-snug ${item.completed ? 'text-text-secondary line-through' : 'text-text-primary'}`}>
                                                        {item.text}
                                                    </span>

                                                    {/* Task Resources */}
                                                    {item.resources && item.resources.length > 0 && (
                                                        <div className="flex flex-wrap gap-2 mt-1">
                                                            {item.resources.map((res, i) => (
                                                                <a
                                                                    key={i}
                                                                    href={res.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    title={res.title}
                                                                    className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium transition-all ${res.type === 'video'
                                                                            ? 'bg-primary/20 text-primary hover:bg-primary/30 border border-primary/20'
                                                                            : 'bg-surface-border/50 text-text-secondary hover:text-text-primary hover:bg-surface-border border border-white/5'
                                                                        }`}
                                                                >
                                                                    {res.type === 'video' ? <PlayCircle size={12} /> : <FileText size={12} />}
                                                                    <span className="truncate max-w-[120px]">{res.type === 'video' ? 'Watch Tutorial' : 'Read Guide'}</span>
                                                                </a>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                                <button
                                                    onClick={() => handleDeleteSubItem(item.id)}
                                                    className="opacity-0 group-hover:opacity-100 text-red-500/50 hover:text-red-500 transition-all flex-shrink-0 ml-1 mt-0.5"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>

                            {/* AI Enrichment */}
                            {subItems.length === 0 && (
                                <button
                                    onClick={handleEnrich}
                                    disabled={isEnriching}
                                    className="w-full flex items-center justify-center gap-2 p-3 mb-2 bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-500/30 rounded-lg text-purple-200 transition-all group"
                                >
                                    {isEnriching ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                                    <span className="text-sm font-medium">
                                        {isEnriching ? 'Designing Learning Path...' : 'Auto-Generate Learning Plan'}
                                    </span>
                                </button>
                            )}

                            {/* Add Item */}
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Add milestone..."
                                    value={newSubItemText}
                                    onChange={(e) => setNewSubItemText(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddSubItem()}
                                    className="flex-1 bg-surface-border/50 border border-surface-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-primary transition-colors"
                                />
                                <button
                                    onClick={handleAddSubItem}
                                    className="p-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors border border-primary/20"
                                >
                                    <Plus size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="flex gap-2 pt-4 border-t border-white/10">
                            <button
                                onClick={handleSave}
                                className="flex-1 flex items-center justify-center gap-2 bg-success hover:bg-success/90 text-white py-2 rounded-lg font-medium shadow-lg shadow-success/20 transition-all active:scale-95"
                            >
                                <Save size={18} />
                                <span className="ml-2">Save</span>
                            </button>
                            <button
                                onClick={handleDelete}
                                className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors border border-red-500/20"
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>

                        {/* General Resources */}
                        {resources.length > 0 && (
                            <div className="space-y-2 pt-4 border-t border-white/10">
                                <label className="text-xs uppercase tracking-wider text-text-secondary font-semibold">General Resources</label>
                                <div className="space-y-2">
                                    {resources.map((resource, index) => (
                                        <a
                                            key={index}
                                            href={resource.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-3 p-3 bg-surface-border/20 hover:bg-surface-border/40 border border-surface-border/30 rounded-lg transition-colors group"
                                        >
                                            <div className="p-2 bg-deep-space rounded text-primary">
                                                {resource.type === 'video' ? <Clock size={16} /> :
                                                    resource.type === 'book' ? <Square size={16} /> :
                                                        <Clock size={16} />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm font-medium text-text-primary truncate group-hover:text-primary transition-colors">
                                                    {resource.title}
                                                </h4>
                                                <span className="text-xs text-text-secondary capitalize">{resource.type}</span>
                                            </div>
                                            <ExternalLink size={14} className="text-text-secondary group-hover:text-primary transition-colors" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </motion.aside>
            )}
        </AnimatePresence>
    );
}
