import { useEffect, useState } from 'react';

const getMode = (width) => {
  if (width >= 1440) return 'desktop';
  if (width >= 1200) return 'compact';
  if (width >= 900) return 'tablet';
  return 'mobile';
};

export default function useResponsive() {
  const [mode, setMode] = useState(() =>
    getMode(typeof window === 'undefined' ? 1440 : window.innerWidth),
  );

  useEffect(() => {
    const handleResize = () => {
      const nextMode = getMode(window.innerWidth);
      setMode((currentMode) => currentMode === nextMode ? currentMode : nextMode);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    mode,
    isDesktop: mode === 'desktop',
    isCompact: mode === 'compact',
    isTablet: mode === 'tablet',
    isMobile: mode === 'mobile',
  };
}
