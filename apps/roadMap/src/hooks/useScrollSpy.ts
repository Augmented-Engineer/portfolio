import { useState, useEffect, useRef } from 'react';
import { Goal } from '@/types/roadmap';

export function useScrollSpy(goals: Goal[]) {
  const [activeGoalId, setActiveGoalId] = useState<string | null>(null);
  const [isAtTop, setIsAtTop] = useState(true);
  const [scrollPercentage, setScrollPercentage] = useState(0);
  const isProgrammaticScroll = useRef(false);

  const lockScrollSpy = () => {
    isProgrammaticScroll.current = true;
  };

  const unlockScrollSpy = () => {
    // Разблокируем только после завершения плавного скролла
    setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 100);
  };

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const percent = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

          setScrollPercentage(Math.min(100, Math.max(0, percent)));
          setIsAtTop(scrollY < 100);

          // Если сейчас идет программный скролл к выбранной цели — не перезаписываем ID
          if (isProgrammaticScroll.current) {
            ticking = false;
            return;
          }

          if (scrollY < 100) {
            setActiveGoalId(null);
            ticking = false;
            return;
          }

          let currentId: string | null = null;
          const viewportAnchor = 160;

          for (const goal of goals) {
            const el = document.getElementById(`goal-${goal.id}`);
            if (el) {
              const rect = el.getBoundingClientRect();
              if (rect.top <= viewportAnchor && rect.bottom >= viewportAnchor - 50) {
                currentId = goal.id;
                break;
              }
            }
          }

          if (currentId) {
            setActiveGoalId(currentId);
          }
          ticking = false;
        });

        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [goals]);

  return { activeGoalId, setActiveGoalId, isAtTop, scrollPercentage, lockScrollSpy, unlockScrollSpy };
}
