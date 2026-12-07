import './PropertiesPanel.scss';

import useEditor from '../../hooks/useEditor';

import TextProperties from './TextProperties';
import ShapeProperties from './ShapeProperties';

export default function PropertiesPanel({ onClose, children }) {
    const {
        selectedElement,
        selectedElementId,

        updateElement,

        deleteSelectedElement,

        toggleElementVisibility,
        toggleElementLock,
    } = useEditor();

    /*
     * --------------------------------------------------
     * EMPTY STATE
     * --------------------------------------------------
     */

    if (!selectedElement) {
        return (
            <aside className="properties-panel">
      {children}
                <div className="properties-panel__header">
                    <div>
                        <h2 className="properties-panel__title">
                            Свойства
                        </h2>

                        <p className="properties-panel__subtitle">
                            Выберите объект на холсте
                        </p>
                    </div>

                    <button
                        type="button"
                        className="properties-panel__close"
                        onClick={onClose}
                        aria-label="Закрыть панель свойств"
                        title="Закрыть панель"
                    >
                        ×
                    </button>
                </div>

                <div className="properties-panel__empty">
                    <div className="properties-panel__empty-icon">
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M4 7.5C4 5.567 5.567 4 7.5 4H16.5C18.433 4 20 5.567 20 7.5V16.5C20 18.433 18.433 20 16.5 20H7.5C5.567 20 4 18.433 4 16.5V7.5Z"
                                stroke="currentColor"
                                strokeWidth="1.5"
                            />

                            <path
                                d="M8 12H16"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                            />

                            <path
                                d="M12 8V16"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                            />
                        </svg>
                    </div>

                    <strong>
                        Объект не выбран
                    </strong>

                    <span>
            Кликните по объекту на карточке,
            чтобы изменить его свойства
          </span>
                </div>
            </aside>
        );
    }

    /*
     * --------------------------------------------------
     * HELPERS
     * --------------------------------------------------
     */

    const update = (
        changes,
    ) => {
        if (!selectedElementId) {
            return;
        }

        updateElement(
            selectedElementId,
            changes,
        );
    };

    const getNumberValue = (
        value,
        fallback = 0,
    ) => {
        const number =
            Number(value);

        return Number.isFinite(number)
            ? number
            : fallback;
    };

    /*
     * --------------------------------------------------
     * POSITION
     * --------------------------------------------------
     */

    const handlePositionChange = (
        property,
        value,
    ) => {
        update({
            [property]: getNumberValue(
                value,
                selectedElement[property] || 0,
            ),
        });
    };

    /*
     * --------------------------------------------------
     * SIZE
     * --------------------------------------------------
     */

    const handleSizeChange = (
        property,
        value,
    ) => {
        const number =
            getNumberValue(
                value,
                selectedElement[property] || 24,
            );

        update({
            [property]: Math.max(
                1,
                Math.round(number),
            ),
        });
    };

    /*
     * --------------------------------------------------
     * ROTATION
     * --------------------------------------------------
     */

    const handleRotationChange = (
        value,
    ) => {
        update({
            rotation: getNumberValue(
                value,
                0,
            ),
        });
    };

    /*
     * --------------------------------------------------
     * OPACITY
     * --------------------------------------------------
     */

    const opacity =
        Math.round(
            (
                selectedElement.opacity ??
                1
            ) * 100,
        );

    const handleOpacityChange = (
        event,
    ) => {
        const value =
            Number(event.target.value);

        update({
            opacity:
                Math.max(
                    0,
                    Math.min(
                        100,
                        value,
                    ),
                ) / 100,
        });
    };

    /*
     * --------------------------------------------------
     * DELETE
     * --------------------------------------------------
     */

    const handleDelete = () => {
        if (!selectedElementId) {
            return;
        }

        deleteSelectedElement();
    };

    /*
     * --------------------------------------------------
     * VISIBILITY
     * --------------------------------------------------
     */

    const isVisible =
        selectedElement.visible !== false;

    const handleToggleVisibility =
        () => {
            if (!selectedElementId) {
                return;
            }

            toggleElementVisibility(
                selectedElementId,
            );
        };

    /*
     * --------------------------------------------------
     * LOCK
     * --------------------------------------------------
     */

    const isLocked =
        selectedElement.locked === true;

    const handleToggleLock = () => {
        if (!selectedElementId) {
            return;
        }

        toggleElementLock(
            selectedElementId,
        );
    };

    /*
     * --------------------------------------------------
     * TYPE LABEL
     * --------------------------------------------------
     */

    const typeLabels = {
        text: 'Текст',
        rectangle: 'Прямоугольник',
        circle: 'Круг',
        image: 'Изображение',
        icon: 'Иконка',
    };

    const typeLabel =
        typeLabels[
            selectedElement.type
            ] ||
        'Объект';

    /*
     * --------------------------------------------------
     * RENDER
     * --------------------------------------------------
     */

    return (
        <aside className="properties-panel">
      {children}
            {/*
       * ----------------------------------------------
       * HEADER
       * ----------------------------------------------
       */}

            <div className="properties-panel__header">
                <div>
                    <h2 className="properties-panel__title">
                        Свойства
                    </h2>

                    <p className="properties-panel__subtitle">
                        {selectedElement.name ||
                            typeLabel}
                    </p>
                </div>

                <div className="properties-panel__header-actions">
            

                    <button
                        type="button"
                        className="properties-panel__close"
                        onClick={onClose}
                        aria-label="Закрыть панель свойств"
                        title="Закрыть панель"
                    >
                        ×
                    </button>
                </div>
            </div>

            {/*
       * ----------------------------------------------
       * GENERAL
       * ----------------------------------------------
       */}

            <div className="properties-panel__section">
                <div className="properties-panel__section-title">
                    Общие
                </div>

                {/*
         * POSITION
         */}

                <div className="properties-panel__group">
                    <label className="properties-panel__label">
                        Позиция
                    </label>

                    <div className="properties-panel__grid">
                        <div className="properties-panel__field">
              <span>
                X
              </span>

                            <input
                                type="number"
                                value={
                                    Number.isFinite(
                                        Number(
                                            selectedElement.x,
                                        ),
                                    )
                                        ? selectedElement.x
                                        : 0
                                }
                                onChange={(event) =>
                                    handlePositionChange(
                                        'x',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>

                        <div className="properties-panel__field">
              <span>
                Y
              </span>

                            <input
                                type="number"
                                value={
                                    Number.isFinite(
                                        Number(
                                            selectedElement.y,
                                        ),
                                    )
                                        ? selectedElement.y
                                        : 0
                                }
                                onChange={(event) =>
                                    handlePositionChange(
                                        'y',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                    </div>
                </div>

                {/*
         * SIZE
         */}

                {selectedElement.type !==
                    'circle' && (
                        <div className="properties-panel__group">
                            <label className="properties-panel__label">
                                Размер
                            </label>

                            <div className="properties-panel__grid">
                                <div className="properties-panel__field">
                <span>
                  W
                </span>

                                    <input
                                        type="number"
                                        min="1"
                                        value={
                                            Number.isFinite(
                                                Number(
                                                    selectedElement.width,
                                                ),
                                            )
                                                ? selectedElement.width
                                                : 0
                                        }
                                        onChange={(event) =>
                                            handleSizeChange(
                                                'width',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="properties-panel__field">
                <span>
                  H
                </span>

                                    <input
                                        type="number"
                                        min="1"
                                        value={
                                            Number.isFinite(
                                                Number(
                                                    selectedElement.height,
                                                ),
                                            )
                                                ? selectedElement.height
                                                : 0
                                        }
                                        onChange={(event) =>
                                            handleSizeChange(
                                                'height',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                {/*
         * CIRCLE RADIUS
         */}

                {selectedElement.type ===
                    'circle' && (
                        <div className="properties-panel__group">
                            <label className="properties-panel__label">
                                Радиус
                            </label>

                            <div className="properties-panel__field properties-panel__field--full">
              <span>
                R
              </span>

                                <input
                                    type="number"
                                    min="1"
                                    value={
                                        Number.isFinite(
                                            Number(
                                                selectedElement.radius,
                                            ),
                                        )
                                            ? selectedElement.radius
                                            : 0
                                    }
                                    onChange={(event) =>
                                        update({
                                            radius:
                                                Math.max(
                                                    1,
                                                    Math.round(
                                                        Number(
                                                            event.target.value,
                                                        ) || 1,
                                                    ),
                                                ),
                                        })
                                    }
                                />
                            </div>
                        </div>
                    )}

                {/*
         * ROTATION
         */}

                <div className="properties-panel__group">
                    <label className="properties-panel__label">
                        Поворот
                    </label>

                    <div className="properties-panel__field properties-panel__field--full">
            <span>
              °
            </span>

                        <input
                            type="number"
                            value={
                                Number.isFinite(
                                    Number(
                                        selectedElement.rotation,
                                    ),
                                )
                                    ? selectedElement.rotation
                                    : 0
                            }
                            onChange={(event) =>
                                handleRotationChange(
                                    event.target.value,
                                )
                            }
                        />
                    </div>
                </div>

                {/*
         * OPACITY
         */}

                <div className="properties-panel__group">
                    <div className="properties-panel__label-row">
                        <label className="properties-panel__label">
                            Прозрачность
                        </label>

                        <span className="properties-panel__value">
              {opacity}%
            </span>
                    </div>

                    <input
                        className="properties-panel__range"
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={opacity}
                        onChange={
                            handleOpacityChange
                        }
                    />
                </div>
            </div>

            {/*
       * ----------------------------------------------
       * SPECIALIZED PROPERTIES
       * ----------------------------------------------
       */}

            {selectedElement.type ===
                'text' && (
                    <TextProperties
                        element={selectedElement}
                        update={update}
                    />
                )}

            {(
                selectedElement.type === 'rectangle' ||
                selectedElement.type === 'circle' ||
                selectedElement.type === 'icon'
            ) && (
                <ShapeProperties
                    element={selectedElement}
                    update={update}
                />
            )}

            {/*
       * ----------------------------------------------
       * ACTIONS
       * ----------------------------------------------
       */}

            <div className="properties-panel__section properties-panel__section--actions">
                <button
                    type="button"
                    className={[
                        'properties-panel__action',
                        isVisible
                            ? ''
                            : 'is-active',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                    onClick={
                        handleToggleVisibility
                    }
                >
          <span className="properties-panel__action-icon">
            {isVisible ? (
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                >
                    <path
                        d="M2.5 12C4.4 7.8 7.7 5.5 12 5.5C16.3 5.5 19.6 7.8 21.5 12C19.6 16.2 16.3 18.5 12 18.5C7.7 18.5 4.4 16.2 2.5 12Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />

                    <circle
                        cx="12"
                        cy="12"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />
                </svg>
            ) : (
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                >
                    <path
                        d="M3 3L21 21"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                    />

                    <path
                        d="M10.6 5.7C11.05 5.57 11.52 5.5 12 5.5C16.3 5.5 19.6 7.8 21.5 12C20.7 13.77 19.62 15.18 18.29 16.23"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                    />

                    <path
                        d="M6.1 7.1C4.58 8.25 3.38 9.88 2.5 12C4.4 16.2 7.7 18.5 12 18.5C13.2 18.5 14.32 18.31 15.35 17.94"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                    />
                </svg>
            )}
          </span>

                    <span>
            {isVisible
                ? 'Скрыть'
                : 'Показать'}
          </span>
                </button>

                <button
                    type="button"
                    className={[
                        'properties-panel__action',
                        isLocked
                            ? 'is-active'
                            : '',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                    onClick={
                        handleToggleLock
                    }
                >
          <span className="properties-panel__action-icon">
            {isLocked ? (
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                >
                    <rect
                        x="5"
                        y="10"
                        width="14"
                        height="10"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />

                    <path
                        d="M8 10V7C8 4.79 9.79 3 12 3C14.21 3 16 4.79 16 7V10"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />
                </svg>
            ) : (
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                >
                    <rect
                        x="5"
                        y="10"
                        width="14"
                        height="10"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />

                    <path
                        d="M8 10V7C8 4.79 9.79 3 12 3C13.12 3 14.13 3.46 14.86 4.2"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                    />
                </svg>
            )}
          </span>

                    <span>
            {isLocked
                ? 'Разблокировать'
                : 'Заблокировать'}
          </span>
                </button>

                <button
                    type="button"
                    className="properties-panel__action properties-panel__action--danger"
                    onClick={handleDelete}
                >
          <span className="properties-panel__action-icon">
            <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
            >
              <path
                  d="M4 7H20"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
              />

              <path
                  d="M9 7V4H15V7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
              />

              <path
                  d="M7 7L8 20H16L17 7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
              />

              <path
                  d="M10 11V16"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
              />

              <path
                  d="M14 11V16"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
              />
            </svg>
          </span>

                    <span>
            Удалить объект
          </span>
                </button>
            </div>
        </aside>
    );
}