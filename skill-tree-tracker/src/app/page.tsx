import { Header } from '@/components/ui/Header';
import { Toolbar } from '@/components/ui/Toolbar';
import { InputBox } from '@/components/ui/InputBox';
import { DetailsPanel } from '@/components/ui/DetailsPanel';
import { TreeCanvas } from '@/components/canvas/TreeCanvas';

import { FlowProviderWrapper } from '@/components/providers/FlowProviderWrapper';

export default function Home() {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-deep-space">
      <Header />
      <FlowProviderWrapper>
        <Toolbar />
        <InputBox />
        <DetailsPanel />

        {/* Canvas Layer */}
        <div className="absolute inset-0 z-0 pt-16">
          <TreeCanvas />
        </div>
      </FlowProviderWrapper>
    </main>
  );
}
