import './LayersPanel.scss';
import useEditor from '../../hooks/useEditor';

const getLayerName = (element) => {
  if (element.name) return element.name;
  if (element.type === 'text') return element.text?.split('\n')[0] || 'Текст';
  if (element.type === 'image') return 'Изображение';
  if (element.type === 'circle') return 'Круг';
  return 'Прямоугольник';
};

const getLayerIcon = (type) => ({
  text: 'T',
  image: '◉',
  circle: '●',
  rectangle: '□',
}[type] || '◇');

export default function LayersPanel({ onClose }) {
  const {
    activeSlide,
    selectedElementId,
    setSelectedElement,
    toggleElementVisibility,
    toggleElementLock,
    deleteElement,
    moveElementForward,
    moveElementBackward,
  } = useEditor();

  const elements = activeSlide?.elements || [];
  const layers = [...elements].reverse();

  const selectLayer = (element) => {
    if (element.visible !== false) {
      setSelectedElement(element.id);
    }
  };

  const moveLayer = (fromLayerIndex, toLayerIndex) => {
    if (
      fromLayerIndex < 0 ||
      toLayerIndex < 0 ||
      fromLayerIndex >= layers.length ||
      toLayerIndex >= layers.length ||
      fromLayerIndex === toLayerIndex
    ) {
      return;
    }

    const source = layers[fromLayerIndex];
    if (!source?.id) return;

    const distance = Math.abs(fromLayerIndex - toLayerIndex);

    if (fromLayerIndex > toLayerIndex) {
      for (let i = 0; i < distance; i += 1) {
        if (typeof moveElementForward !== 'function') return;
        moveElementForward(source.id);
      }
      return;
    }

    for (let i = 0; i < distance; i += 1) {
      if (typeof moveElementBackward !== 'function') return;
      moveElementBackward(source.id);
    }
  };

  return (
    <section className="layers-panel">
      <div className="layers-panel__head">
        <div>
          <h2>
            Слои <span>{layers.length}</span>
          </h2>
          <p>Инструменты для вашей карточки</p>
        </div>
        {onClose && (
          <button
            type="button"
            className="panel-close"
            onClick={onClose}
            aria-label="Закрыть панель"
          >
            ✕
          </button>
        )}
      </div>

      {layers.length ? (
        <div className="layers-list">
          {layers.map((element, index) => (
            <div
              className={[
                'layer-item',
                selectedElementId === element.id ? 'is-selected' : '',
                element.visible === false ? 'is-hidden' : '',
                element.locked ? 'is-locked' : '',
              ].filter(Boolean).join(' ')}
              key={element.id}
              role="button"
              tabIndex={0}
              onClick={() => selectLayer(element)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  selectLayer(element);
                }
              }}
            >
              <span className="layer-item__type" aria-hidden="true">
                {getLayerIcon(element.type)}
              </span>

              <span
                className="layer-item__name"
                title={getLayerName(element)}
              >
                {getLayerName(element)}
              </span>

              <span className="layer-item__actions">
                <button
                  type="button"
                  aria-label={element.visible === false ? 'Показать слой' : 'Скрыть слой'}
                  title={element.visible === false ? 'Показать' : 'Скрыть'}
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleElementVisibility(element.id);
                  }}
                >
                  {element.visible === false ? '◌' : '◉'}
                </button>

                <button
                  type="button"
                  aria-label={element.locked ? 'Разблокировать слой' : 'Заблокировать слой'}
                  title={element.locked ? 'Разблокировать' : 'Заблокировать'}
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleElementLock(element.id);
                  }}
                >
                  {element.locked ? '▣' : '▢'}
                </button>

                <button
                  type="button"
                  aria-label="Удалить слой"
                  title="Удалить"
                  onClick={(event) => {
                    event.stopPropagation();
                    deleteElement(element.id);
                  }}
                >
                  ×
                </button>

                <button
                  type="button"
                  aria-label="Поднять слой"
                  title="Поднять"
                  disabled={index === 0}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (index === 0) return;
                    moveLayer(index, index - 1);
                  }}
                >
                  ↑
                </button>

                <button
                  type="button"
                  aria-label="Опустить слой"
                  title="Опустить"
                  disabled={index === layers.length - 1}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (index === layers.length - 1) return;
                    moveLayer(index, index + 1);
                  }}
                >
                  ↓
                </button>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="layers-empty">На этом слайде пока нет слоёв.</p>
      )}
    </section>
  );
}
