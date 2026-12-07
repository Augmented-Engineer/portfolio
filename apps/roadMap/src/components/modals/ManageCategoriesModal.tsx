import React, { useState, useEffect } from "react";
import { CategoryItem } from '@/types/roadmap';
import { X, Plus, Trash2, Tag, Edit2, Check } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';

interface ManageCategoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  onAddCategory: (category: CategoryItem) => void;
  onDeleteCategory: (categoryId: string) => void;
  onUpdateCategory: (oldName: string, updated: CategoryItem) => void;
}

export const COLOR_PALETTES = [
  { label: 'Изумруд', dotBg: 'bg-emerald-500', color: 'text-emerald-500', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-950/40', borderLight: 'border-emerald-200', borderDark: 'dark:border-emerald-800/50' },
  { label: 'Бирюза', dotBg: 'bg-teal-500', color: 'text-teal-500', bgLight: 'bg-teal-50', bgDark: 'dark:bg-teal-950/40', borderLight: 'border-teal-200', borderDark: 'dark:border-teal-800/50' },
  { label: 'Небо', dotBg: 'bg-sky-500', color: 'text-sky-500', bgLight: 'bg-sky-50', bgDark: 'dark:bg-sky-950/40', borderLight: 'border-sky-200', borderDark: 'dark:border-sky-800/50' },
  { label: 'Синий', dotBg: 'bg-blue-600', color: 'text-blue-600', bgLight: 'bg-blue-50', bgDark: 'dark:bg-blue-950/40', borderLight: 'border-blue-200', borderDark: 'dark:border-blue-800/50' },
  { label: 'Индиго', dotBg: 'bg-indigo-500', color: 'text-indigo-500', bgLight: 'bg-indigo-50', bgDark: 'dark:bg-indigo-950/40', borderLight: 'border-indigo-200', borderDark: 'dark:border-indigo-800/50' },
  { label: 'Фиолет', dotBg: 'bg-purple-500', color: 'text-purple-500', bgLight: 'bg-purple-50', bgDark: 'dark:bg-purple-950/40', borderLight: 'border-purple-200', borderDark: 'dark:border-purple-800/50' },
  { label: 'Фуксия', dotBg: 'bg-fuchsia-500', color: 'text-fuchsia-500', bgLight: 'bg-fuchsia-50', bgDark: 'dark:bg-fuchsia-950/40', borderLight: 'border-fuchsia-200', borderDark: 'dark:border-fuchsia-800/50' },
  { label: 'Розовый', dotBg: 'bg-rose-500', color: 'text-rose-500', bgLight: 'bg-rose-50', bgDark: 'dark:bg-rose-950/40', borderLight: 'border-rose-200', borderDark: 'dark:border-rose-800/50' },
  { label: 'Красный', dotBg: 'bg-red-500', color: 'text-red-500', bgLight: 'bg-red-50', bgDark: 'dark:bg-red-950/40', borderLight: 'border-red-200', borderDark: 'dark:border-red-800/50' },
  { label: 'Оранж', dotBg: 'bg-orange-500', color: 'text-orange-500', bgLight: 'bg-orange-50', bgDark: 'dark:bg-orange-950/40', borderLight: 'border-orange-200', borderDark: 'dark:border-orange-800/50' },
  { label: 'Янтарь', dotBg: 'bg-amber-500', color: 'text-amber-500', bgLight: 'bg-amber-50', bgDark: 'dark:bg-amber-950/40', borderLight: 'border-amber-200', borderDark: 'dark:border-amber-800/50' },
  { label: 'Лайм', dotBg: 'bg-lime-500', color: 'text-lime-500', bgLight: 'bg-lime-50', bgDark: 'dark:bg-lime-950/40', borderLight: 'border-lime-200', borderDark: 'dark:border-lime-800/50' },
  { label: 'Нейтральный', dotBg: 'bg-neutral-500', color: 'text-neutral-500', bgLight: 'bg-neutral-100', bgDark: 'dark:bg-neutral-800', borderLight: 'border-neutral-200', borderDark: 'dark:border-neutral-700' },
];

export const ManageCategoriesModal: React.FC<ManageCategoriesModalProps> = ({
  isOpen,
  onClose,
  categories,
  onAddCategory,
  onDeleteCategory,
  onUpdateCategory,
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColorIdx, setEditColorIdx] = useState<number>(0);
  const [originalName, setOriginalName] = useState('');
  const [catToDelete, setCatToDelete] = useState<{id: string, name: string} | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (catToDelete) {
          setCatToDelete(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, catToDelete]);


  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const palette = COLOR_PALETTES[selectedColorIdx];
    const { label, dotBg, ...colors } = palette;
    const newCategory: CategoryItem = {
      id: `cat-${Date.now()}`,
      name: newCatName.trim(),
      ...colors,
    };

    onAddCategory(newCategory);
    setNewCatName('');
  };

  const startEdit = (cat: CategoryItem) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setOriginalName(cat.name);
    const idx = COLOR_PALETTES.findIndex(p => p.color === cat.color);
    setEditColorIdx(idx >= 0 ? idx : 0);
  };

  const saveEdit = (cat: CategoryItem) => {
    if (!editName.trim()) return;
    const palette = COLOR_PALETTES[editColorIdx];
    const { label, dotBg, ...colors } = palette;
    const updated: CategoryItem = {
      ...cat,
      name: editName.trim(),
      ...colors,
    };
    onUpdateCategory(originalName, updated);
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-backdrop-in">
      <div className="w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-2xl space-y-5 animate-modal-in will-change-transform">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-neutral-400" />
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 font-mono">
              Управление категориями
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

        {/* Создание категории */}
        <form onSubmit={handleAdd} className="space-y-3 bg-neutral-50 dark:bg-neutral-800/40 p-4 rounded-xl border border-neutral-100 dark:border-neutral-800">
          <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 block font-semibold">Новая категория</span>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Название (например: Спорт, Проекты)..."
              className="flex-1 text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 outline-none text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
            />
            <button
              type="submit"
              disabled={!newCatName.trim()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-medium hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Создать</span>
            </button>
          </div>

          <div className="pt-2">
            <span className="text-[10px] font-mono text-neutral-400 block mb-2">Выберите цвет:</span>
            <div className="flex items-center gap-2 flex-wrap">
              {COLOR_PALETTES.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  className={`w-6 h-6 rounded-full transition-all flex items-center justify-center ${p.dotBg} ${
                    selectedColorIdx === idx ? 'ring-2 ring-offset-2 ring-neutral-900 dark:ring-neutral-100 scale-110 shadow-sm' : 'opacity-70 hover:opacity-100 hover:scale-105'
                  }`}
                  title={p.label}
                >
                  {selectedColorIdx === idx && <Check className="w-3 h-3 text-white stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Список существующих категорий */}
        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 block px-1 font-semibold">
            Существующие категории ({categories.length})
          </span>
          {categories.map((cat) => {
            const isEditing = editingId === cat.id;
            const currentPalette = COLOR_PALETTES.find(p => p.color === cat.color) || COLOR_PALETTES[0];

            return (
              <div
                key={cat.id}
                className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm space-y-3"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        autoFocus
                        className="flex-1 text-xs bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg px-2.5 py-1.5 outline-none text-neutral-900 dark:text-neutral-100 font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(cat)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-medium hover:opacity-90"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Готово</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-2 py-1.5 text-xs text-neutral-400 hover:text-neutral-600"
                      >
                        Отмена
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-neutral-400 block">Новый цвет:</span>
                      <div className="flex items-center gap-2 flex-wrap">
                        {COLOR_PALETTES.map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setEditColorIdx(idx)}
                            className={`w-5 h-5 rounded-full transition-all flex items-center justify-center ${p.dotBg} ${
                              editColorIdx === idx ? 'ring-2 ring-offset-2 ring-neutral-900 dark:ring-neutral-100 scale-110 shadow-sm' : 'opacity-60 hover:opacity-100'
                            }`}
                            title={p.label}
                          >
                            {editColorIdx === idx && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-3.5 h-3.5 rounded-full ${currentPalette.dotBg}`} />
                      <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                        {cat.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                        title="Редактировать имя и цвет"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {categories.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setCatToDelete({ id: cat.id, name: cat.name })}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                          title="Удалить категорию"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <ConfirmModal isOpen={!!catToDelete} title="Удалить категорию?" message={`Удалить категорию "${catToDelete?.name}"?`} confirmText="Удалить" onConfirm={() => { if (catToDelete) onDeleteCategory(catToDelete.id); setCatToDelete(null); }} onCancel={() => setCatToDelete(null)} />
      </div>
    </div>
  );
};
