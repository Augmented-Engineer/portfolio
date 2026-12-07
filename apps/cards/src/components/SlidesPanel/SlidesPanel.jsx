import { useState } from 'react';
import './SlidesPanel.scss';
import useEditor from '../../hooks/useEditor';

export default function SlidesPanel() {
  const [editingSlideId, setEditingSlideId] =
      useState(null);

  const [draftName, setDraftName] =
      useState('');

  const {
    project,
    activeSlideId,
    setActiveSlide,
    addSlide,
    renameSlide,
    duplicateSlide,
    deleteSlide,
  } = useEditor();

  const slides = Array.isArray(
      project?.slides,
  )
      ? project.slides
      : [];

  const beginRename = (slide) => {
    setEditingSlideId(slide.id);
    setDraftName(slide.name || '');
  };

  const confirmRename = (slideId) => {
    renameSlide(
        slideId,
        draftName,
    );

    setEditingSlideId(null);
  };

  const cancelRename = () => {
    setEditingSlideId(null);
    setDraftName('');
  };

  const handleRenameKeyDown = (
      event,
      slideId,
  ) => {
    if (event.key === 'Enter') {
      event.preventDefault();

      confirmRename(slideId);

      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();

      cancelRename();
    }
  };

  return (
      <section className="slides-panel">
        <div className="section-label">
          <span>Слайды</span>

          <span>
          {slides.length}
        </span>
        </div>

        <div className="slide-list">
          {slides.map(
              (slide, index) => {
                const isActive =
                    activeSlideId ===
                    slide.id;

                const isEditing =
                    editingSlideId ===
                    slide.id;

                return (
                    <div
                        className={[
                          'slide-item',
                          isActive
                              ? 'is-active'
                              : '',
                        ]
                            .filter(Boolean)
                            .join(' ')}
                        key={slide.id}
                    >
                      <button
                          className="slide-item__select"
                          type="button"
                          onClick={() =>
                              setActiveSlide(
                                  slide.id,
                              )
                          }
                      >
                  <span className="slide-item__number">
                    {String(
                        index + 1,
                    ).padStart(2, '0')}
                  </span>

                        <span className="slide-item__name">
                    {isEditing ? (
                        <input
                            autoFocus
                            value={draftName}
                            aria-label="Название слайда"
                            onClick={(event) =>
                                event.stopPropagation()
                            }
                            onChange={(event) =>
                                setDraftName(
                                    event.target.value,
                                )
                            }
                            onBlur={() =>
                                confirmRename(
                                    slide.id,
                                )
                            }
                            onKeyDown={(event) =>
                                handleRenameKeyDown(
                                    event,
                                    slide.id,
                                )
                            }
                        />
                    ) : (
                        <b
                            title={
                                slide.name ||
                                'Без названия'
                            }
                        >
                          {slide.name ||
                              'Без названия'}
                        </b>
                    )}
                  </span>
                      </button>

                      <div className="slide-item__actions">
                        <button
                            type="button"
                            aria-label="Переименовать слайд"
                            title="Переименовать"
                            onClick={(event) => {
                              event.stopPropagation();

                              beginRename(slide);
                            }}
                        >
                          ✎
                        </button>

                        <button
                            type="button"
                            aria-label="Дублировать слайд"
                            title="Дублировать"
                            onClick={(event) => {
                              event.stopPropagation();

                              duplicateSlide(
                                  slide.id,
                              );
                            }}
                        >
                          ⧉
                        </button>

                        <button
                            type="button"
                            aria-label="Удалить слайд"
                            title={
                              slides.length === 1
                                  ? 'Нельзя удалить единственный слайд'
                                  : 'Удалить'
                            }
                            disabled={
                                slides.length === 1
                            }
                            onClick={(event) => {
                              event.stopPropagation();

                              deleteSlide(
                                  slide.id,
                              );
                            }}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                );
              },
          )}
        </div>

        <button
            className="add-slide"
            type="button"
            onClick={addSlide}
        >
          + Добавить слайд
        </button>
      </section>
  );
}