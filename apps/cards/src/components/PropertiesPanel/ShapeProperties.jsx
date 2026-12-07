import { useRef } from 'react';
import './ShapeProperties.scss';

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
    <label className="shape-properties__control">
        <span className="shape-properties__control-label">
            {label}
        </span>

      <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(event) =>
              onChange(
                  event.target.value,
              )
          }
      />
    </label>
);


export default function ShapeProperties({
                                          element,
                                          update,
                                        }) {
  const rafRef = useRef(null);

  if (!element) {
    return null;
  }


  const x = toFiniteNumber(
      element.x,
      0,
  );

  const y = toFiniteNumber(
      element.y,
      0,
  );

  const width = toFiniteNumber(
      element.width,
      300,
  );

  const height = toFiniteNumber(
      element.height,
      120,
  );

  const radius = toFiniteNumber(
      element.radius,
      100,
  );

  const cornerRadius = toFiniteNumber(
      element.cornerRadius,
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


  const isCircle =
      element.type === 'circle';


  
    // Безопасное получение HEX-цвета для <input type="color">
    const getValidColor = (fill, stroke) => {
        const isValidHex = (val) => typeof val === 'string' && /^#[0-9A-Fa-f]{6}$/.test(val);
        if (isValidHex(fill)) return fill;
        if (isValidHex(stroke)) return stroke;
        return '#7357FF';
    };
    const currentColor = getValidColor(element.fill, element.stroke);

  return (
      <div className="shape-properties">

        {/* =================================================
                COLOR
                ================================================= */}

        <section className="shape-properties__section">
          <div className="shape-properties__heading">
            <h3>Заливка</h3>
          </div>

          <div className="shape-properties__color">
            <input
                type="color"
                value={currentColor}
                onChange={(event) => {
                    const nextColor = event.target.value;
                    if (rafRef.current) cancelAnimationFrame(rafRef.current);
                    rafRef.current = requestAnimationFrame(() => {
                        if (element.fill === 'none' && element.stroke) {
                            update({ stroke: nextColor });
                        } else {
                            update({ fill: nextColor });
                        }
                    });
                }}
                aria-label="Цвет фигуры"
            />
            <div className="shape-properties__color-info">
                <span>Цвет фигуры</span>
                <span className="shape-properties__color-value">
                    {element.fill === 'none' && element.stroke ? element.stroke : currentColor}
                </span>
            </div>
          </div>
        </section>


        {/* =================================================
                POSITION / SIZE
                ================================================= */}

        <section className="shape-properties__section">
          <div className="shape-properties__heading">
            <h3>
              Положение и размер
            </h3>
          </div>

          <div className="shape-properties__grid">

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


            {isCircle ? (
                <NumberControl
                    label="Радиус"
                    value={radius}
                    min={8}
                    onChange={(value) =>
                        handleNumberChange(
                            'radius',
                            value,
                            radius,
                            (number) =>
                                Math.max(
                                    8,
                                    number,
                                ),
                        )
                    }
                />
            ) : (
                <>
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
                      label="Высота"
                      value={height}
                      min={24}
                      onChange={(value) =>
                          handleNumberChange(
                              'height',
                              value,
                              height,
                              (number) =>
                                  Math.max(
                                      24,
                                      number,
                                  ),
                          )
                      }
                  />
                </>
            )}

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

          </div>
        </section>


        {/* =================================================
                CORNER RADIUS
                ================================================= */}

        {!isCircle && (
            <section className="shape-properties__section">
              <div className="shape-properties__heading">
                <h3>Скругление</h3>
              </div>

              <div className="shape-properties__grid">
                <NumberControl
                    label="Радиус"
                    value={cornerRadius}
                    min={0}
                    max={
                        Math.min(
                            width,
                            height,
                        ) / 2
                    }
                    onChange={(value) =>
                        handleNumberChange(
                            'cornerRadius',
                            value,
                            cornerRadius,
                            (number) =>
                                Math.max(
                                    0,
                                    Math.min(
                                        Math.min(
                                            width,
                                            height,
                                        ) / 2,
                                        number,
                                    ),
                                ),
                        )
                    }
                />
              </div>
            </section>
        )}


        {/* =================================================
                OPACITY
                ================================================= */}



      </div>
  );
}
