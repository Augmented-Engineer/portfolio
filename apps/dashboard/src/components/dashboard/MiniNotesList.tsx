import React from 'react';
import { FileText, Lightbulb } from 'lucide-react';
import { Note } from '../../types';

interface MiniNotesListProps {
  notes: Note[];
  onNavigateNotes?: () => void;
  onNavigateIdeas?: () => void;
}

export const MiniNotesList: React.FC<MiniNotesListProps> = ({
  notes,
  onNavigateNotes,
  onNavigateIdeas,
}) => {
  const generalNotes = notes.filter((n) => !n.isIdea);
  const ideas = notes.filter((n) => n.isIdea);

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-500" />
            <h4 className="font-semibold text-sm text-slate-800 dark:text-white">Заметки</h4>
          </div>
          <button
            onClick={onNavigateNotes}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Все заметки &rarr;
          </button>
        </div>
        <div className="space-y-2">
          {generalNotes.map((note) => (
            <article
              key={note.id}
              className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {note.title}
                </span>
                <span className="text-[10px] text-slate-400">{note.dateText}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                {note.preview}
              </p>
            </article>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <h4 className="font-semibold text-sm text-slate-800 dark:text-white">Идеи</h4>
          </div>
          <button
            onClick={onNavigateIdeas}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Все идеи &rarr;
          </button>
        </div>
        <div className="space-y-2">
          {ideas.map((idea) => (
            <article
              key={idea.id}
              className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {idea.title}
                </span>
                <span className="text-[10px] text-slate-400">{idea.dateText}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                {idea.preview}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};