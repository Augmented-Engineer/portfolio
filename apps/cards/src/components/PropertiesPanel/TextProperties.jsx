import { useRef } from 'react';
import useEditor from '../../hooks/useEditor';
import './TextProperties.scss';

const FONT_STYLES = [
  { value: 'normal', weight: 400, label: 'Обычный' },
  { value: 'bold', weight: 700, label: 'Жирный' },
  { value: 'italic', weight: 400, label: 'Курсив' },
];

const FONT_FAMILIES = [
  'Inter',
  'Arial',
  'Georgia',
  'Helvetica',
  'Times New Roman',
];

const ALIGNMENTS = [
  {
    value: 'left',
    label: 'Влево',
  },
  {
    value: 'center',
    label: 'По центру',
  },
  {
    value: 'right',
    label: 'Вправо',
  },
];

const toFiniteNumber = (
    value,
    fallback = 0,
) => {
  const number = Number(value);

  return Number.isFinite(number)
      ? number
      : fallback;
};

const NumberControl = ({
                         label,
                         value,
                         onChange,
                         min,
                         max,
                         step = 1,
                       }) => (
    <label className="text-properties__control">
        <span className="text-properties__control-label">
            {label}
        </span>

      <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(event) =>
              onChange(event.target.value)
          }
      />
    </label>
);

export default function TextProperties({ element, update: updateProp }) {
  const rafRef = useRef(null);
  const {
    updateText,
  } = useEditor();

  if (!element) {
    return null;
  }

  const update = (changes) => {
    updateText(
        element.id,
        changes,
    );
  };

  const fontSize = toFiniteNumber(
      element.fontSize,
      64,
  );

  const width = toFiniteNumber(
      element.width,
      500,
  );

  const x = toFiniteNumber(
      element.x,
      0,
  );

  const y = toFiniteNumber(
      element.y,
      0,
  );

  const rotation = toFiniteNumber(
      element.rotation,
      0,
  );

  const opacity = Math.round(
      Math.max(
          0,
          Math.min(
              1,
              toFiniteNumber(
                  element.opacity,
                  1,
              ),
          ),
      ) * 100,
  );

  const activeFontStyle =
      FONT_STYLES.some((item) => item.value === (element.fontStyle || 'normal'))
          ? (element.fontStyle || 'normal')
          : 'normal';

  const align =
      ALIGNMENTS.some(
          (item) =>
              item.value === element.align,
      )
          ? element.align
          : 'left';

  const handleNumberChange = (
      property,
      value,
      fallback,
      normalize,
  ) => {
    const number =
        toFiniteNumber(
            value,
            fallback,
        );

    update({
      [property]:
          normalize(number),
    });
  };

  return (
      <div className="text-properties">
        <section className="text-properties__section">
          <div className="text-properties__heading">
            <h3>Текст</h3>
          </div>

          <textarea
              className="text-properties__textarea"
              value={element.text ?? ''}
              onChange={(event) =>
                  update({
                    text:
                    event.target.value,
                  })
              }
              aria-label="Текст элемента"
              placeholder="Введите текст"
          />
        </section>

        <section className="text-properties__section">
          <div className="text-properties__heading">
            <h3>
              Положение и размер
            </h3>
          </div>

          <div className="text-properties__grid">
            <NumberControl
                label="X"
                value={x}
                onChange={(value) =>
                    handleNumberChange(
                        'x',
                        value,
                        x,
                        (number) =>
                            number,
                    )
                }
            />

            <NumberControl
                label="Y"
                value={y}
                onChange={(value) =>
                    handleNumberChange(
                        'y',
                        value,
                        y,
                        (number) =>
                            number,
                    )
                }
            />

            <NumberControl
                label="Ширина"
                value={width}
                min={24}
                onChange={(value) =>
                    handleNumberChange(
                        'width',
                        value,
                        width,
                        (number) =>
                            Math.max(
                                24,
                                number,
                            ),
                    )
                }
            />

            <NumberControl
                label="Поворот"
                value={rotation}
                min={-360}
                max={360}
                onChange={(value) =>
                    handleNumberChange(
                        'rotation',
                        value,
                        rotation,
                        (number) =>
                            number,
                    )
                }
            />

            <NumberControl
                label="Прозрачность"
                value={opacity}
                min={0}
                max={100}
                onChange={(value) =>
                    handleNumberChange(
                        'opacity',
                        value,
                        opacity,
                        (number) =>
                            Math.max(
                                0,
                                Math.min(
                                    100,
                                    number,
                                ),
                            ) / 100,
                    )
                }
            />
          </div>
        </section>

        <section className="text-properties__section">
          <div className="text-properties__heading">
            <h3>Шрифт</h3>
          </div>

          <div className="text-properties__stack">
            <label className="text-properties__control">
                        <span className="text-properties__control-label">
                            Семейство
                        </span>

              <select
                  value={
                      element.fontFamily ||
                      'Inter'
                  }
                  onChange={(event) =>
                      update({
                        fontFamily:
                        event.target.value,
                      })
                  }
              >
                {FONT_FAMILIES.map(
                    (font) => (
                        <option
                            key={font}
                            value={font}
                        >
                          {font}
                        </option>
                    ),
                )}
              </select>
            </label>

            <NumberControl
                label="Размер"
                value={fontSize}
                min={8}
                max={320}
                onChange={(value) =>
                    handleNumberChange(
                        'fontSize',
                        value,
                        fontSize,
                        (number) =>
                            Math.max(
                                8,
                                Math.min(
                                    320,
                                    number,
                                ),
                            ),
                    )
                }
            />
          </div>

          <div className="text-properties__subheading">
            Начертание
          </div>

          <div
              className="text-properties__button-group"
              role="group"
              aria-label="Начертание"
          >
            {FONT_STYLES.map((item) => (
                <button
                    key={item.value}
                    type="button"
                    className={[
                      'text-properties__toggle',
                      (element.fontStyle || 'normal') === item.value ? 'is-active' : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => {
                      const actualUpdate = updateProp || updateText;
                      if (actualUpdate) {
                        actualUpdate({
                          fontStyle: item.value,
                          fontWeight: item.weight,
                        });
                      }
                    }}
                >
                  {item.label}
                </button>
            ))}
          </div>
        </section>

        <section className="text-properties__section">
          <div className="text-properties__heading">
            <h3>Выравнивание</h3>
          </div>

          <div
              className="text-properties__button-group text-properties__button-group--three"
              role="group"
              aria-label="Выравнивание"
          >
            {ALIGNMENTS.map(
                (item) => (
                    <button
                        key={item.value}
                        type="button"
                        className={[
                          'text-properties__toggle',
                          align ===
                          item.value
                              ? 'is-active'
                              : '',
                        ]
                            .filter(
                                Boolean,
                            )
                            .join(' ')}
                        onClick={() =>
                            update({
                              align:
                              item.value,
                            })
                        }
                    >
                      {item.label}
                    </button>
                ),
            )}
          </div>
        </section>

        <section className="text-properties__section">
          <div className="text-properties__heading">
            <h3>Цвет</h3>
          </div>

          <div className="text-properties__color">
            <input
                type="color"
                value={element.fill || '#171719'}
                onChange={(event) => {
                    const nextColor = event.target.value;
                    const actualUpdate = updateProp || updateText;
                    if (rafRef.current) cancelAnimationFrame(rafRef.current);
                    rafRef.current = requestAnimationFrame(() => {
                        if (actualUpdate) actualUpdate({ fill: nextColor });
                    });
                }}
                aria-label="Цвет текста"
            />
            <div className="text-properties__color-info">
                <span>Цвет текста</span>
                <span className="text-properties__color-value">
                    {element.fill || '#171719'}
                </span>
            </div>
          </div>
        </section>
      </div>
  );
}