import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import { projectDocsService, RepoDocFile } from '../services/projectDocsService';
import {
  FolderGit2,
  FileText,
  Save,
  Terminal,
  Layers,
  Milestone,
  FileCode,
  Plus,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

interface DocsViewProps {
  projects: Project[];
}

export const DocsView: React.FC<DocsViewProps> = ({ projects }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects[0]?.id || ''
  );
  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const [files, setFiles] = useState<RepoDocFile[]>([]);
  const [activeFilePath, setActiveFilePath] = useState<string>('README.md');
  const [currentContent, setCurrentContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [newAdrName, setNewAdrName] = useState<string>('');
  const [showAdrModal, setShowAdrModal] = useState<boolean>(false);
  const [mobileView, setMobileView] = useState<'tree' | 'editor'>('tree');

  const loadProjectDocs = async () => {
    if (!selectedProject?.rootPath) {
      setFiles([]);
      return;
    }
    setLoading(true);
    try {
      const res = await projectDocsService.fetchDocs(
        selectedProject.rootPath,
        selectedProject.name
      );
      setFiles(res.files);
      const cur = res.files.find((f) => f.path === activeFilePath) || res.files[0];
      if (cur) {
        setActiveFilePath(cur.path);
        setCurrentContent(cur.content);
      }
    } catch (err: any) {
      setStatusMessage('Ошибка: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjectDocs();
  }, [selectedProjectId, selectedProject?.rootPath]);

  const handleSelectFile = (file: RepoDocFile) => {
    setActiveFilePath(file.path);
    setCurrentContent(file.content);
    setStatusMessage('');
    setMobileView('editor');
  };

  const handleSave = async () => {
    if (!selectedProject?.rootPath) return;
    setIsSaving(true);
    setStatusMessage('');
    try {
      await projectDocsService.saveFile(
        selectedProject.rootPath,
        activeFilePath,
        currentContent
      );
      setFiles((prev) =>
        prev.map((f) =>
          f.path === activeFilePath
            ? { ...f, exists: true, content: currentContent }
            : f
        )
      );
      setStatusMessage('✓ Сохранено');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (e: any) {
      setStatusMessage('Ошибка сохранения: ' + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleInitScaffolding = async () => {
    if (!selectedProject?.rootPath) return;
    setLoading(true);
    try {
      await projectDocsService.initScaffolding(
        selectedProject.rootPath,
        selectedProject.name
      );
      await loadProjectDocs();
      setStatusMessage('✓ Структура развернута');
    } catch (e: any) {
      setStatusMessage('Ошибка: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdr = async () => {
    if (!selectedProject?.rootPath || !newAdrName.trim()) return;
    const cleanName = newAdrName
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
    const newPath = `docs/architecture/ADR/${cleanName}.md`;
    const dateStr = new Date().toISOString().slice(0, 10);
    const initialAdrContent = `# ADR: ${newAdrName}

## Дата: ${dateStr}

## Статус
Принято

## Контекст
Проблема, требующая решения...

## Решение
Выбранный подход...

## Последствия
Плюсы и минусы...
`;

    try {
      await projectDocsService.saveFile(
        selectedProject.rootPath,
        newPath,
        initialAdrContent
      );
      setShowAdrModal(false);
      setNewAdrName('');
      await loadProjectDocs();
      setActiveFilePath(newPath);
      setCurrentContent(initialAdrContent);
      setMobileView('editor');
    } catch (e: any) {
      alert('Ошибка создания ADR: ' + e.message);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentContent, activeFilePath, selectedProject]);

  const adrFiles = files.filter((f) => f.path.startsWith('docs/architecture/ADR/'));

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
            <FolderGit2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">
              Инженерная документация
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {selectedProject?.rootPath || 'Путь не указан в проекте'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {selectedProject?.rootPath && (
            <button
              onClick={loadProjectDocs}
              disabled={loading}
              title="Обновить файлы"
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-500 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {!selectedProject?.rootPath ? (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 text-center text-amber-500">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
          <h3 className="font-semibold text-sm mb-1">Не задан путь к репозиторию</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Отредактируйте проект и укажите локальный путь через кнопку выбора папки.
          </p>
        </div>
      ) : (
        <>
          <div className="flex lg:hidden bg-slate-200 dark:bg-slate-800 p-1 rounded-xl text-xs font-medium">
            <button
              onClick={() => setMobileView('tree')}
              className={`flex-1 py-2 text-center rounded-lg transition-colors ${
                mobileView === 'tree'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Структура
            </button>
            <button
              onClick={() => setMobileView('editor')}
              className={`flex-1 py-2 text-center rounded-lg transition-colors ${
                mobileView === 'editor'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Редактор ({activeFilePath.split('/').pop()})
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className={`space-y-4 lg:col-span-1 ${mobileView === 'tree' ? 'block' : 'hidden lg:block'}`}>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
                <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <Terminal className="w-3.5 h-3.5 text-blue-500" />
                  <span>Оперативный</span>
                </div>
                <div className="mt-1 space-y-1">
                  {['README.md', 'CHANGELOG.md'].map((rel) => {
                    const f = files.find((item) => item.path === rel);
                    const active = activeFilePath === rel;
                    return (
                      <button
                        key={rel}
                        onClick={() => f && handleSelectFile(f)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          active
                            ? 'bg-blue-500/10 text-blue-500 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          {rel}
                        </span>
                        {f?.exists ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        ) : (
                          <span className="text-[10px] text-slate-400">new</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
                <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <Layers className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Контрактный</span>
                </div>
                <div className="mt-1 space-y-1">
                  {['docs/api/openapi.yaml'].map((rel) => {
                    const f = files.find((item) => item.path === rel);
                    const active = activeFilePath === rel;
                    return (
                      <button
                        key={rel}
                        onClick={() => f && handleSelectFile(f)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          active
                            ? 'bg-emerald-500/10 text-emerald-500 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <FileCode className="w-3.5 h-3.5 shrink-0" />
                          API / OpenAPI
                        </span>
                        {f?.exists ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        ) : (
                          <span className="text-[10px] text-slate-400">new</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
                <div className="flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <div className="flex items-center gap-2">
                    <Milestone className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Стратегия / ADR</span>
                  </div>
                  <button
                    onClick={() => setShowAdrModal(true)}
                    title="Добавить ADR"
                    className="text-indigo-500 hover:text-indigo-400"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-1 space-y-1">
                  {(() => {
                    const f = files.find((item) => item.path === 'docs/ROADMAP.md');
                    const active = activeFilePath === 'docs/ROADMAP.md';
                    return (
                      <button
                        key="roadmap"
                        onClick={() => f && handleSelectFile(f)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          active
                            ? 'bg-indigo-500/10 text-indigo-500 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Milestone className="w-3.5 h-3.5 shrink-0" />
                          ROADMAP.md
                        </span>
                        {f?.exists ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        ) : (
                          <span className="text-[10px] text-slate-400">new</span>
                        )}
                      </button>
                    );
                  })()}

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] font-semibold text-slate-400 px-2 uppercase">
                    ADR Решения:
                  </div>
                  {adrFiles.map((f) => {
                    const label = f.path.replace('docs/architecture/ADR/', '');
                    const active = activeFilePath === f.path;
                    return (
                      <button
                        key={f.path}
                        onClick={() => handleSelectFile(f)}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                          active
                            ? 'bg-indigo-500/10 text-indigo-500 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={handleInitScaffolding}
                className="w-full py-2 px-3 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-500 dark:text-slate-400 hover:border-indigo-500 hover:text-indigo-500 transition-colors"
              >
                Создать 3 уровня шаблонов
              </button>
            </div>

            <div className={`lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col shadow-sm overflow-hidden min-h-[460px] ${mobileView === 'editor' ? 'flex' : 'hidden lg:flex'}`}>
              <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/30">
                <div className="flex items-center gap-2 font-mono text-xs text-slate-700 dark:text-slate-200 font-semibold truncate">
                  <FileCode className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span className="truncate">{activeFilePath}</span>
                </div>

                <div className="flex items-center gap-2">
                  {statusMessage && (
                    <span className="text-xs text-emerald-500 font-medium truncate max-w-[120px] sm:max-w-none">
                      {statusMessage}
                    </span>
                  )}
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? '...' : 'Сохранить'}</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 p-3 sm:p-4">
                <textarea
                  value={currentContent}
                  onChange={(e) => setCurrentContent(e.target.value)}
                  placeholder="Содержимое файла..."
                  className="w-full h-full min-h-[380px] bg-transparent font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 resize-none focus:outline-none leading-relaxed"
                />
              </div>
            </div>
          </div>
        </>
      )}

      {showAdrModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Новое ADR решение
            </h3>
            <input
              type="text"
              value={newAdrName}
              onChange={(e) => setNewAdrName(e.target.value)}
              placeholder="0002-migrate-database"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowAdrModal(false)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Отмена
              </button>
              <button
                onClick={handleCreateAdr}
                className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-medium"
              >
                Создать
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};