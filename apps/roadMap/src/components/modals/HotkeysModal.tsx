import React from 'react';
import { X, Command } from 'lucide-react';

interface HotkeysModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SHORTCUTS = [
    { key: 'J / ↓', desc: 'Перейти к следующей цели на шкале' },
    { key: 'K / ↑', desc: 'Перейти к предыдущей цели на шкале' },
    { key: 'Space / Enter', desc: 'Развернуть или свернуть выбранную веху' },
    { key: 'N', desc: 'Быстро создать новую цель' },
    { key: '⌘K / Ctrl+K', desc: 'Фокус на строку поиска' },
    { key: 'Esc', desc: 'Закрыть окна, свернуть веху или очистить поиск' },
    { key: '?', desc: 'Открыть это окно справки' },
];

export const HotkeysModal: React.FC<HotkeysModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-backdrop-in">
            <div className="w-full max-w-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 shadow-2xl space-y-4 animate-modal-in will-change-transform">
                <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
                    <div className="flex items-center gap-1.5">
                        <Command className="w-4 h-4 text-neutral-400" />
                        <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 font-mono">
                            Горячие клавиши
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="space-y-2.5">
                    {SHORTCUTS.map((s, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs">
                            <span className="text-neutral-500 dark:text-neutral-400">{s.desc}</span>
                            <kbd className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 font-mono text-[11px]">
                                {s.key}
                            </kbd>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};