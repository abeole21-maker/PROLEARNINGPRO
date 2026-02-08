import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { addEdge, applyNodeChanges, applyEdgeChanges, Connection, EdgeChange, NodeChange } from 'reactflow';
import { SkillTreeState, SkillNode } from './types';

const INITIAL_NODES: SkillNode[] = [
    {
        id: '1',
        type: 'skill',
        position: { x: 0, y: 0 },
        data: {
            title: 'Web Development',
            category: 'Frontend',
            mastery: 'advanced',
            progress: 75,
            subSkills: ['HTML', 'CSS', 'JS'],
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString(),
        },
    },
    {
        id: '2',
        type: 'skill',
        position: { x: 300, y: 0 },
        data: {
            title: 'React',
            category: 'Framework',
            mastery: 'intermediate',
            progress: 45,
            subSkills: ['Hooks', 'Context'],
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString(),
        },
    },
    {
        id: '3',
        type: 'skill',
        position: { x: 150, y: 200 },
        data: {
            title: 'Next.js',
            category: 'Framework',
            mastery: 'beginner',
            progress: 10,
            isAISuggestion: true,
            lastUpdated: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            subSkills: [],
        },
    },
];

const INITIAL_EDGES = [
    { id: 'e1-2', source: '1', target: '2', animated: true },
    { id: 'e2-3', source: '2', target: '3', animated: true, style: { strokeDasharray: '5,5' } },
];

export const useSkillStore = create<SkillTreeState>()(
    persist(
        (set, get) => ({
            nodes: [], // Start empty, will be hydrated from storage or initialized if empty
            edges: [],
            showGrid: true,
            selectedNodeId: null,
            categoryColors: {},

            selectNode: (id: string | null) => set({ selectedNodeId: id }),

            setCategoryColor: (category: string, color: string) =>
                set((state) => ({
                    categoryColors: { ...state.categoryColors, [category]: color }
                })),

            toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),

            addNode: (node: SkillNode) => {
                set({ nodes: [...get().nodes, node] });
            },

            updateNode: (id: string, data: Partial<SkillNode['data']>) => {
                set({
                    nodes: get().nodes.map((node) => {
                        if (node.id !== id) return node;

                        // Merge existing data with updates
                        const newData = { ...node.data, ...data };

                        // Auto-calculate progress if sub-items exist
                        if (newData.subItems && newData.subItems.length > 0) {
                            const completedCount = newData.subItems.filter(i => i.completed).length;
                            const totalCount = newData.subItems.length;
                            const calculatedProgress = Math.round((completedCount / totalCount) * 100);

                            newData.progress = calculatedProgress;

                            // Auto-set mastery based on progress
                            if (calculatedProgress === 100) newData.mastery = 'master';
                            else if (calculatedProgress >= 80) newData.mastery = 'expert';
                            else if (calculatedProgress >= 60) newData.mastery = 'advanced';
                            else if (calculatedProgress >= 40) newData.mastery = 'intermediate';
                            else newData.mastery = 'beginner';
                        }

                        return {
                            ...node,
                            data: {
                                ...newData,
                                // If it was an AI suggestion, interaction converts it to a regular skill
                                isAISuggestion: false,
                                lastUpdated: new Date().toISOString()
                            }
                        };
                    }),
                });
            },

            removeNode: (id: string) => {
                set({
                    nodes: get().nodes.filter((node) => node.id !== id),
                    edges: get().edges.filter((edge) => edge.source !== id && edge.target !== id),
                });
            },

            onNodesChange: (changes: NodeChange[]) => {
                set({
                    nodes: applyNodeChanges(changes, get().nodes) as SkillNode[],
                });
            },

            onEdgesChange: (changes: EdgeChange[]) => {
                set({
                    edges: applyEdgeChanges(changes, get().edges),
                });
            },

            onConnect: (connection: Connection) => {
                set({
                    edges: addEdge(connection, get().edges),
                });
            },

            setNodes: (nodes) => set({ nodes }),
            setEdges: (edges) => set({ edges }),
        }),
        {
            name: 'skill-tree-storage',
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                // If empty after rehydration (first load), seed with initial data
                if (state && state.nodes.length === 0) {
                    state.setNodes(INITIAL_NODES);
                    state.setEdges(INITIAL_EDGES);
                }
            }
        }
    )
);
