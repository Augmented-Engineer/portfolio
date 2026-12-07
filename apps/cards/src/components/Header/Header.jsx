import './Header.scss';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import useEditor from '../../hooks/useEditor';

const Icon = ({ name, size = 18 }) => {
  const paths = {
    undo: <path d="M8 7 4 11l4 4M5 11h9a4 4 0 0 1 4 4" />,
    redo: <path d="m16 7 4 4-4 4m3-4H10a4 4 0 0 0-4 4" />,
    download: <><path d="M12 3v11m0 0 4-4m-4 4-4-4" /><path d="M4 17v3h16v-3" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></>,
    moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  };

  return (
      <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
      >
        {paths[name]}
      </svg>
  );
};

const downloadDataUrl = (dataUrl, fileName) => {
  const link = document.createElement('a');

  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
};

const requestCanvasExport = (format) =>
    new Promise((resolve, reject) => {
      let settled = false;

      const finish = (callback, value) => {
        if (settled) {
          return;
        }

        settled = true;
        window.clearTimeout(timeout);
        callback(value);
      };

      const timeout = window.setTimeout(() => {
        finish(
            reject,
            new Error('Canvas export is unavailable.'),
        );
      }, 5000);

      window.dispatchEvent(
          new CustomEvent(
              'cardcraft:export-image',
              {
                detail: {
                  format,
                  resolve: (dataUrl) =>
                      finish(resolve, dataUrl),
                  reject: (error) =>
                      finish(reject, error),
                },
              },
          ),
      );
    });

export default function Header({ theme, onThemeToggle , onMenuToggle, isMenuOpen}) {
  const {
    project,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useEditor();

  const [shareMessage, setShareMessage] = useState('');
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);

  useEffect(() => {
    if (!shareMessage) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      setShareMessage('');
    }, 2200);

    return () => window.clearTimeout(timeout);
  }, [shareMessage]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;

      if (
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement ||
          target instanceof HTMLSelectElement ||
          target?.isContentEditable
      ) {
        return;
      }

      if (
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === 'z'
      ) {
        event.preventDefault();

        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }

        return;
      }

      if (
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === 'y'
      ) {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [undo, redo]);

  const handleDownload = async (format) => {
    setDownloadOpen(false);
    setExportBusy(true);

    try {
      const dataUrl =
          await requestCanvasExport(format);

      const extension =
          format === 'jpg'
              ? 'jpg'
              : 'png';

      downloadDataUrl(
          dataUrl,
          `${project.name || 'cardcraft-project'}.${extension}`,
      );
    } catch (error) {
      setShareMessage(
          'Не удалось сохранить изображение',
      );
    } finally {
      setExportBusy(false);
    }
  };

  return (
      <header className="header">
        <button
          type="button"
          className="header__menu-btn"
          onClick={onMenuToggle}
          aria-label={isMenuOpen ? "Закрыть меню" : "Открыть меню инструментов"}
        >
          <Icon name="menu" size={20} />
        </button>
        <div className="brand">
          <span className="brand__mark">C</span>
          <div>
            <strong>CARDCRAFT</strong>
            <span>Конструктор карточек</span>
          </div>
        </div>

        <div className="header__divider" />

        <button className="project-name" type="button">
          {project.name}
          <span>⌄</span>
        </button>

        <span className="save-status">
        <i />
        Сохранено
      </span>

        <div className="header__actions">
          <button
              className="theme-toggle"
              type="button"
              role="switch"
              aria-checked={theme === 'dark'}
              aria-label={
                theme === 'dark'
                    ? 'Включить светлую тему'
                    : 'Включить тёмную тему'
              }
              title={
                theme === 'dark'
                    ? 'Светлая тема'
                    : 'Тёмная тема'
              }
              onClick={onThemeToggle}
          >
            <Icon
                name={theme === 'dark' ? 'sun' : 'moon'}
                size={16}
            />
            <span>{theme === 'dark' ? 'Светлая' : 'Тёмная'}</span>
          </button>

          <div className="history-actions">
            <button
                type="button"
                aria-label="Отменить"
                title="Отменить (Ctrl/Cmd + Z)"
                disabled={!canUndo()}
                onClick={undo}
            >
              <Icon name="undo" />
            </button>

            <button
                type="button"
                aria-label="Повторить"
                title="Повторить (Ctrl/Cmd + Shift + Z)"
                disabled={!canRedo()}
                onClick={redo}
            >
              <Icon name="redo" />
            </button>
          </div>

          <div className="download-action">
            <button
                className="button button--primary"
                type="button"
                aria-haspopup="menu"
                aria-expanded={downloadOpen}
                disabled={exportBusy}
                onClick={() =>
                    setDownloadOpen((open) => !open)
                }
            >
              <Icon name="download" />
              {exportBusy
                  ? 'Сохранение…'
                  : 'Скачать'}
              <span className="download-action__chevron">
              {downloadOpen ? '⌃' : '⌄'}
            </span>
            </button>

            {downloadOpen &&
                createPortal(
                    <div
                        className="download-menu"
                        role="menu"
                        aria-label="Формат изображения"
                    >
                      <div className="download-menu__title">
                        Формат изображения
                      </div>

                      <button
                          type="button"
                          role="menuitem"
                          onClick={() =>
                              handleDownload('png')
                          }
                      >
                            <span className="download-menu__format">
                                PNG
                            </span>
                        <span>
                                Без потерь
                            </span>
                      </button>

                      <button
                          type="button"
                          role="menuitem"
                          onClick={() =>
                              handleDownload('jpg')
                          }
                      >
                            <span className="download-menu__format">
                                JPG
                            </span>
                        <span>
                                Меньше размер
                            </span>
                      </button>
                    </div>,
                    document.body,
                )}
          </div>
        </div>
      </header>
  );
}
