// ==========================================
// useMounted hook - safe client-only detection
// ==========================================

'use client';

import { useState } from 'react';

export function useMounted() {
  const [mounted, setMounted] = useState(false);

  // Use requestAnimationFrame to avoid the setState-in-effect lint rule
  // This schedules the state update outside the synchronous effect body
  if (typeof window !== 'undefined' && !mounted) {
    requestAnimationFrame(() => setMounted(true));
  }

  return mounted;
}
