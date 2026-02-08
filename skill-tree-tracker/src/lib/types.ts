import { Node, Edge } from 'reactflow';

export type MasteryLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'master';

export interface SubItem {
    id: string;
    text: string;
    completed: boolean;
    createdAt: string;
    resources?: Resource[];
}

export interface SkillData {
    title: string;
    description?: string;
    category?: string;
    mastery: MasteryLevel;
    progress: number; // 0-100
    hoursSpent?: number;
    subSkills?: string[];
    subItems?: SubItem[];
    resources?: Resource[];
    isAISuggestion?: boolean;
    createdAt: string;
    lastUpdated: string;
}

export interface Resource {
    title: string;
    url: string;
    type: 'course' | 'book' | 'article' | 'video' | 'documentation';
    source?: string;
}

// React Flow Node with our custom data
export type SkillNode = Node<SkillData>;

export interface SkillTreeState {
    nodes: SkillNode[];
    edges: Edge[];
    showGrid: boolean;
    selectedNodeId: string | null;
    categoryColors: Record<string, string>;

    // Actions
    addNode: (node: SkillNode) => void;
    updateNode: (id: string, data: Partial<SkillData>) => void;
    removeNode: (id: string) => void;
    toggleGrid: () => void;
    selectNode: (id: string | null) => void;
    setCategoryColor: (category: string, color: string) => void;
    onNodesChange: (changes: any) => void;
    onEdgesChange: (changes: any) => void;
    onConnect: (connection: any) => void;
    setNodes: (nodes: SkillNode[]) => void;
    setEdges: (edges: Edge[]) => void;
}
