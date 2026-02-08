'use client';

import { ReactFlowProvider } from 'reactflow';

export function FlowProviderWrapper({ children }: { children: React.ReactNode }) {
    return (
        <ReactFlowProvider>
            {children}
        </ReactFlowProvider>
    );
}
