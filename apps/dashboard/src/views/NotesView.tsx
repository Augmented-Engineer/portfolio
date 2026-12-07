import React, { useState } from 'react';
import { Plus, Trash2, FolderKanban, Search, Calendar, FileText, Edit2 } from 'lucide-react';
import { Note, Project } from '../types';
import { Badge } from '../components/common/Badge';
import { NoteModal } from '../components/notes/NoteModal';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface NotesViewProps {
  notes: Note[];
  projects: Project[];
  onCreateNote: (noteData: Omit<Note, 'id' | 'createdAt'>) => void;
  onUpdateNote: (id: string, updates: Partial<Omit<Note, 'id'>>) => void;
  onDeleteNote: (id: string) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  projects,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);

  const getProjectName = (projectId: string) => {
    const p = projects.find((item) => item.id === projectId);
    return p ? p.name : 'Общее';
  };

  const filteredNotes = notes.filter((n) => {
    if (selectedProjectId !== 'all' && n.projectId !== selectedProjectId) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = n.title.toLowerCase().includes(q);
      const matchContent = (n.content || '').toLowerCase().includes(q);
      const matchTags = n.tags?.some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchContent && !matchTags) return false;
    }
    return true;
  });

  const currentProject = projects.find((p) => p.id === selectedProjectId);

  const handleOpenCreate = () => {
    setEditingNote(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (note: Note) => {
    setEditingNote(note);
    setIsModalOpen(true);
  };

  const handleSubmitModal = (data: Omit<Note, 'id' | 'createdAt'>) => {
    if (editingNote) {
      onUpdateNote(editingNote.id, data);
    } else {
      onCreateNote(data);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Заметки и документация
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {selectedProjectId === 'all'
              ? `Всего заметок: ${notes.length}`
              : `Проект «${currentProject?.name}»: ${filteredNotes.length} заметок`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2 text-white rounded-xl text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer self-start sm:self-auto shadow-xs"
          style={{ backgroundColor: 'var(--primary)' }}
        >
          <Plus className="w-4 h-4" />
          <span>{selectedProjectId !== 'all' ? `Заметка в ${currentProject?.name}` : 'Новая заметка'}</span>
        </button>
      </header>

      {/* Поиск и чипы */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Поиск по заметкам и тегам..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-[var(--primary)] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedProjectId('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              selectedProjectId === 'all'
                ? 'text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
            style={selectedProjectId === 'all' ? { backgroundColor: 'var(--primary)' } : undefined}
          >
            <span>Все</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedProjectId === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {notes.length}
            </span>
          </button>

          {projects.map((proj) => {
            const count = notes.filter((n) => n.projectId === proj.id).length;
            const isSelected = selectedProjectId === proj.id;

            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedProjectId(proj.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
                style={isSelected ? { backgroundColor: 'var(--primary)' } : undefined}
              >
                <FolderKanban className="w-3.5 h-3.5 opacity-70" />
                <span>{proj.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Сетка заметок */}
      <section aria-label="Список заметок">
        {filteredNotes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredNotes.map((note) => (
              <article
                key={note.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="shrink-0"><Badge label={getProjectName(note.projectId || '')} variant="blue" /></div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(note)}
                        aria-label="Редактировать заметку"
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingNoteId(note.id)}
                        aria-label="Удалить заметку"
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-semibold text-slate-800 dark:text-white text-base mb-2">
                    {note.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-4 whitespace-pre-line mb-4">
                    {note.content}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{note.createdAt || 'Недавно'}</span>
                  </div>

                  {note.tags && note.tags.length > 0 && (
                    <div className="flex gap-1 overflow-hidden">
                      {note.tags.slice(0, 2).map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <FileText className="w-8 h-8 mx-auto text-slate-400 mb-2 opacity-50" />
            <p className="text-sm text-slate-500">В этом разделе пока нет заметок</p>
          </div>
        )}
      </section>

      <NoteModal
        isOpen={isModalOpen}
        projects={projects}
        noteToEdit={editingNote}
        defaultProjectId={selectedProjectId !== 'all' ? selectedProjectId : undefined}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitModal}
      />

      <ConfirmModal
        isOpen={Boolean(deletingNoteId)}
        title="Удаление заметки"
        message="Вы точно хотите безвозвратно удалить эту заметку?"
        confirmText="Удалить заметку"
        onConfirm={() => {
          if (deletingNoteId) onDeleteNote(deletingNoteId);
          setDeletingNoteId(null);
        }}
        onClose={() => setDeletingNoteId(null)}
      />
    </div>
  );
};
