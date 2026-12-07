import { useEffect, useCallback } from 'react';
import { Goal } from '@/types/roadmap';

interface KeyboardNavProps {
    goals: Goal[];
    activeGoalIndex: number;
    setActiveGoalIndex: (index: number | ((prev: number) => number)) => void;
    expandedGoalId: string | null;
    toggleGoal: (id: string) => void;
    collapseAll: () => void;
    onOpenCreateModal: () => void;
    onOpenHotkeysModal: () => void;
    onFocusSearch: () => void;
    isModalOpen: boolean;
}

export function useKeyboardNav({
                                   goals,
                                   activeGoalIndex,
                                   setActiveGoalIndex,
                                   expandedGoalId,
                                   toggleGoal,
                                   collapseAll,
                                   onOpenCreateModal,
                                   onOpenHotkeysModal,
                                   onFocusSearch,
                                   isModalOpen,
                               }: KeyboardNavProps) {
    const scrollToGoal = useCallback((goalId: string) => {
        const element = document.getElementById(`goal-${goalId}`);
        if (element) {
            const yOffset = -90;
            const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
            window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        }
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Игнорируем нажатия, если пользователь печатает в поле ввода
            const target = e.target as HTMLElement;
            const isInput =
                target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.isContentEditable;

            // Поиск Cmd+K / Ctrl+K работает всегда
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                onFocusSearch();
                return;
            }

            if (isInput) {
                if (e.key === 'Escape') {
                    target.blur();
                }
                return;
            }

            // Если открыто модальное окно, хоткеи навигации не должны срабатывать
            if (isModalOpen) return;

            switch (e.key) {
                case 'j':
                case 'ArrowDown': {
                    e.preventDefault();
                    setActiveGoalIndex((prev) => {
                        const next = prev < goals.length - 1 ? prev + 1 : prev;
                        if (goals[next]) scrollToGoal(goals[next].id);
                        return next;
                    });
                    break;
                }
                case 'k':
                case 'ArrowUp': {
                    e.preventDefault();
                    setActiveGoalIndex((prev) => {
                        const next = prev > 0 ? prev - 1 : 0;
                        if (goals[next]) scrollToGoal(goals[next].id);
                        return next;
                    });
                    break;
                }
                case 'Enter':
                case ' ': {
                    e.preventDefault();
                    if (activeGoalIndex >= 0 && activeGoalIndex < goals.length) {
                        toggleGoal(goals[activeGoalIndex].id);
                    }
                    break;
                }
                case 'n':
                case 'N': {
                    e.preventDefault();
                    onOpenCreateModal();
                    break;
                }
                case '?': {
                    e.preventDefault();
                    onOpenHotkeysModal();
                    break;
                }
                case 'Escape': {
                    e.preventDefault();
                    if (expandedGoalId) {
                        collapseAll();
                    }
                    break;
                }
                default:
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [
        goals,
        activeGoalIndex,
        setActiveGoalIndex,
        expandedGoalId,
        toggleGoal,
        collapseAll,
        onOpenCreateModal,
        onOpenHotkeysModal,
        onFocusSearch,
        isModalOpen,
        scrollToGoal,
    ]);
}