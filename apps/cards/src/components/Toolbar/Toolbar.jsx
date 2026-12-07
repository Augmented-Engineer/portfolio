import './Toolbar.scss';

export default function Toolbar({
                                  tool = 'select',
                                  zoom = null,
                                  onToolChange,
                                  onZoomIn,
                                  onZoomOut,
                                  onFit,
                                }) {
  const displayZoom =
      zoom === null
          ? '—'
          : `${Math.round(
              zoom * 100,
          )}%`;

  return (
      <div
          className="toolbar"
          role="toolbar"
          aria-label="Инструменты холста"
      >
        <div className="toolbar__group">
          <button
              type="button"
              aria-label="Выделение"
              title="Выделение"
              className={
                tool === 'select'
                    ? 'is-active'
                    : ''
              }
              onClick={() =>
                  onToolChange?.(
                      'select',
                  )
              }
          >
            ↖
          </button>

          <button
              type="button"
              aria-label="Рука"
              title="Рука"
              className={
                tool === 'hand'
                    ? 'is-active'
                    : ''
              }
              onClick={() =>
                  onToolChange?.(
                      'hand',
                  )
              }
          >
            ✋
          </button>
        </div>

        <div
            className="toolbar__group toolbar__group--zoom"
        >
          <button
              type="button"
              aria-label="Уменьшить масштаб"
              title="Уменьшить масштаб"
              onClick={
                onZoomOut
              }
          >
            −
          </button>

          <span
              aria-label={`Масштаб ${displayZoom}`}
          >
            {displayZoom}
          </span>

          <button
              type="button"
              aria-label="Увеличить масштаб"
              title="Увеличить масштаб"
              onClick={
                onZoomIn
              }
          >
            +
          </button>
        </div>

        <button
            className="toolbar__fit"
            type="button"
            onClick={onFit}
        >
          По размеру
        </button>
      </div>
  );
}