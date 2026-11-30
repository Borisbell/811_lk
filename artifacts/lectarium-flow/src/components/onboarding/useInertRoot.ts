import { useEffect } from 'react';

/** Makes the app root inert while an onboarding overlay is open (Radix portals live outside it). */
export function useInertRoot(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const root = document.getElementById('root');
    if (!root) return;
    const previous = root.inert;
    root.inert = true;
    return () => { root.inert = previous; };
  }, [active]);
}
