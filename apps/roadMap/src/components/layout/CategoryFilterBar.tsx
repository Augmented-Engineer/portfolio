import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Category, CategoryItem } from '@/types/roadmap';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CategoryFilterBarProps {
  categories: CategoryItem[];
  selectedCategory: Category | 'Все';
  onSelectCategory: (name: Category | 'Все') => void;
}

export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => {
      window.removeEventListener('resize', checkScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [categories, checkScroll]);

  const handleWheel = (e: React.WheelEvent) => {
    const el = scrollRef.current;
    if (!el) return;

    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;

      const current = el.scrollLeft;
      const target = Math.max(0, Math.min(maxScroll, current + e.deltaY));

      if ((current === 0 && e.deltaY < 0) || (current === maxScroll && e.deltaY > 0)) {
        return;
      }

      e.preventDefault();
      el.scrollLeft = target;
      checkScroll();
    }
  };

  const scrollByAmount = (offset: number) => {
    const el = scrollRef.current;
    if (!el) return;

    const maxScroll = el.scrollWidth - el.clientWidth;
    const target = Math.max(0, Math.min(maxScroll, el.scrollLeft + offset));

    el.scrollTo({
      left: target,
      behavior: 'smooth',
    });

    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(checkScroll, 320);
  };

  return (
    <div className="relative flex items-center min-w-0 max-w-full sm:max-w-md lg:max-w-xl">
      {/* Стрелка влево (накладывается поверх края, не двигает разметку) */}
      <div
        className={`absolute left-0 z-10 transition-opacity duration-200 ${
          canScrollLeft ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={() => scrollByAmount(-160)}
          className="p-1 rounded-full bg-white/95 dark:bg-neutral-900/95 border border-neutral-200 dark:border-neutral-800 shadow-md text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition-transform hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-sm"
          title="Прокрутить назад"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Контейнер категорий со стабильной шириной */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        onWheel={handleWheel}
        className={`flex items-center gap-1.5 text-xs font-medium overflow-x-auto no-scrollbar py-1 px-1 min-w-0 w-full overscroll-x-contain ${
          canScrollLeft || canScrollRight ? 'mask-fade-x' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectCategory('Все')}
          className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedCategory === 'Все'
              ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-sm font-medium'
              : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
          }`}
        >
          Все
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.name)}
            className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              selectedCategory === cat.name
                ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-sm font-medium'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${cat.color.replace('text-', 'bg-')}`} />
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Стрелка вправо (накладывается поверх края, не двигает разметку) */}
      <div
        className={`absolute right-0 z-10 transition-opacity duration-200 ${
          canScrollRight ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={() => scrollByAmount(160)}
          className="p-1 rounded-full bg-white/95 dark:bg-neutral-900/95 border border-neutral-200 dark:border-neutral-800 shadow-md text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition-transform hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-sm"
          title="Прокрутить вперёд"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
