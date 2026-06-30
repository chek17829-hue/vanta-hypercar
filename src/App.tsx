// ============================================================
// VANTA — app shell.
// A single fixed R3F <Canvas> sits behind the scrolling DOM. The DOM provides
// the scroll height + the readable UI; the Canvas reads global scroll progress
// (set by Lenis) to drive the cinematic camera and car staging.
// ============================================================
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ACESFilmicToneMapping } from 'three';

import { useLenis } from './lib/useLenis';
import { Experience } from './three/Experience';

import { Cursor } from './ui/Cursor';
import { Nav } from './ui/Nav';
import { Hero } from './ui/Hero';
import { Story } from './ui/Story';
import { Configurator } from './ui/Configurator';
import { Performance } from './ui/Performance';
import { Reservation } from './ui/Reservation';
import { Footer } from './ui/Footer';

export default function App() {
  useLenis();

  return (
    <>
      <Cursor />
      <Nav />

      {/* fixed WebGL stage */}
      <div className="fixed inset-0 z-0">
        <Canvas
          shadows
          dpr={[1, 1.6]}
          gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
          camera={{ position: [4.4, 0.5, 4.8], fov: 38, near: 0.1, far: 100 }}
        >
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </Canvas>
      </div>

      {/* scrolling content */}
      <main className="relative z-10">
        <Hero />
        <Story />
        <Configurator />
        <Performance />
        <Reservation />
        <Footer />
      </main>

      {/* a subtle film-grain / vignette frame for the luxury feel */}
      <div className="pointer-events-none fixed inset-0 z-20 shadow-[inset_0_0_220px_60px_rgba(0,0,0,0.7)]" />
    </>
  );
}
