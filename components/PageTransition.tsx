'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface PageTransitionProps {
  pageKey: string;
  children: React.ReactNode;
}

/**
 * Antique Parchment & Manuscript Page Turn Animation
 * Mimics the deliberate, tactile motion of turning the leaf of a heavy, leather-bound manuscript.
 */
export function PageTransition({ pageKey, children }: PageTransitionProps) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pageKey}
        initial={{
          opacity: 0,
          x: 32,
          rotateY: -2.5,
          scale: 0.988,
          filter: 'blur(1.5px)',
        }}
        animate={{
          opacity: 1,
          x: 0,
          rotateY: 0,
          scale: 1,
          filter: 'blur(0px)',
          transition: {
            duration: 0.58,
            ease: [0.22, 1, 0.36, 1], // Custom slow parchment easing
            scale: { duration: 0.52, ease: 'easeOut' },
          },
        }}
        exit={{
          opacity: 0,
          x: -28,
          rotateY: 2.5,
          scale: 0.988,
          filter: 'blur(1px)',
          transition: {
            duration: 0.38,
            ease: [0.4, 0, 0.7, 0.2],
          },
        }}
        style={{
          perspective: 1200,
          transformStyle: 'preserve-3d',
          transformOrigin: 'left center',
        }}
        className="w-full relative"
      >
        {/* Subtle decorative parchment leaf spine/edge light reflection during page turn */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#C59B27]/12 to-transparent opacity-60 z-20 hidden md:block"
          aria-hidden="true"
        />
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
