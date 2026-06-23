/**
 * App - 根组件
 *
 * 布局：FlappyCanvas（含 HUD/Overlays）+ Footer
 */

import { FlappyCanvas } from './components/FlappyCanvas';
import { Footer } from './components/Footer';

function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-md mx-auto p-4 space-y-4">
        <FlappyCanvas />
        <Footer />
      </div>
    </div>
  );
}

export default App;
