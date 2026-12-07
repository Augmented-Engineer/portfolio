import React, { useState } from 'react';
import { Note } from '@/types/roadmap';
import { Plus, Trash2, Edit2, MessageSquare } from 'lucide-react';

interface NotesJournalProps {
    notes: Note[];
    onAddNote: (text: string) => void;
    onUpdateNote: (noteId: string, text: string) => void;
    onDeleteNote: (noteId: string) => void;
}

export const NotesJournal: React.FC<NotesJournalProps> = ({
                                                              notes,
                                                              onAddNote,
                                                              onUpdateNote,
                                                              onDeleteNote,
                                                          }) => {
    const [newNoteText, setNewNoteText] = useState('');
    const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
    const [editText, setEditText] = useState('');

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newNoteText.trim()) {
            onAddNote(newNoteText.trim());
            setNewNoteText('');
        }
    };

    const handleEditSubmit = (noteId: string) => {
        if (editText.trim()) {
            onUpdateNote(noteId, editText.trim());
        }
        setEditingNoteId(null);
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-neutral-400">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Заметки и рефлексии ({notes.length})</span>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-1.5">
        <textarea
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
            placeholder="Записать мысль, вывод или наблюдение..."
            rows={2}
            className="w-full text-xs bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 rounded-lg p-2 outline-none focus:border-neutral-400 dark:focus:border-neutral-500 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
        />
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={!newNoteText.trim()}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-md bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:opacity-90 disabled:opacity-40 transition-opacity"
                    >
                        <Plus className="w-3 h-3" />
                        <span>Записать</span>
                    </button>
                </div>
            </form>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {notes.length === 0 ? (
                    <p className="text-[11px] text-neutral-400 italic">Пока нет заметок к этой цели.</p>
                ) : (
                    notes.map((note) => (
                        <div
                            key={note.id}
                            className="group/note p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/60 space-y-1"
                        >
                            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
                                <span>{note.createdAt}</span>
                                <div className="flex items-center gap-1 opacity-0 group-hover/note:opacity-100 transition-opacity">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingNoteId(note.id);
                                            setEditText(note.text);
                                        }}
                                        className="p-0.5 hover:text-neutral-700 dark:hover:text-neutral-200"
                                    >
                                        <Edit2 className="w-2.5 h-2.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onDeleteNote(note.id)}
                                        className="p-0.5 hover:text-rose-500"
                                    >
                                        <Trash2 className="w-2.5 h-2.5" />
                                    </button>
                                </div>
                            </div>

                            {editingNoteId === note.id ? (
                                <div className="space-y-1">
                  <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={2}
                      className="w-full text-xs bg-white dark:bg-neutral-800 p-1.5 rounded border border-neutral-300 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                  />
                                    <div className="flex justify-end gap-1">
                                        <button
                                            type="button"
                                            onClick={() => setEditingNoteId(null)}
                                            className="text-[10px] text-neutral-400 hover:text-neutral-600 px-1"
                                        >
                                            Отмена
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleEditSubmit(note.id)}
                                            className="text-[10px] bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-2 py-0.5 rounded"
                                        >
                                            Сохранить
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed">
                                    {note.text}
                                </p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};