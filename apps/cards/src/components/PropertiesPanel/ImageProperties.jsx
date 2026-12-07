import useEditor from '../../hooks/useEditor';
import './ImageProperties.scss';


const NumberControl = ({
                           label,
                           value,
                           onChange,
                           min,
                           max,
                           step = 1,
                       }) => {
    const safeValue =
        Number.isFinite(Number(value))
            ? value
            : 0;

    return (
        <label className="image-control-field">
            <span>{label}</span>

            <input
                type="number"
                value={safeValue}
                min={min}
                max={max}
                step={step}
                onChange={(event) => {
                    const nextValue =
                        Number(event.target.value);

                    if (
                        Number.isFinite(nextValue)
                    ) {
                        onChange(nextValue);
                    }
                }}
            />
        </label>
    );
};


const RangeControl = ({
                          label,
                          value,
                          onChange,
                          min,
                          max,
                          step = 1,
                          formatValue,
                      }) => {
    const safeValue =
        Number.isFinite(Number(value))
            ? Number(value)
            : 0;

    return (
        <label className="image-range-control">
      <span>
        <span className="image-range-control__label">
          {label}
        </span>

        <strong>
          {formatValue
              ? formatValue(safeValue)
              : safeValue}
        </strong>
      </span>

            <input
                type="range"
                value={safeValue}
                min={min}
                max={max}
                step={step}
                onChange={(event) => {
                    const nextValue =
                        Number(event.target.value);

                    if (
                        Number.isFinite(nextValue)
                    ) {
                        onChange(nextValue);
                    }
                }}
            />
        </label>
    );
};


const FitButton = ({
                       active,
                       children,
                       onClick,
                   }) => (
    <button
        type="button"
        className={[
            'image-fit-button',
            active
                ? 'image-fit-button--active'
                : '',
        ]
            .filter(Boolean)
            .join(' ')}
        onClick={onClick}
    >
        {children}
    </button>
);


export default function ImageProperties({
                                            element,
                                        }) {
    const {
        updateImage,
        setImageFit,
        updateImageCrop,
        resetImageCrop,
        updateImageFilters,
        resetImageFilters,
    } = useEditor();


    /*
     * --------------------------------------------------
     * SAFE VALUES
     * --------------------------------------------------
     */

    const fit =
        element.fit === 'fit'
            ? 'fit'
            : 'fill';


    const crop = {
        x: 0,
        y: 0,
        scale: 1,
        ...(element.crop || {}),
    };


    const filters = {
        brightness: 0,
        contrast: 0,
        saturation: 0,
        blur: 0,
        ...(element.filters || {}),
    };


    /*
     * --------------------------------------------------
     * HELPERS
     * --------------------------------------------------
     */

    const update = (
        changes,
    ) => {
        updateImage(
            element.id,
            changes,
        );
    };


    const updateFilter = (
        name,
        value,
    ) => {
        updateImageFilters(
            element.id,
            {
                [name]: value,
            },
        );
    };


    const updateCrop = (
        name,
        value,
    ) => {
        updateImageCrop(
            element.id,
            {
                [name]: value,
            },
        );
    };


    const opacity =
        Math.round(
            (Number(element.opacity) || 1) *
            100,
        );


    /*
     * --------------------------------------------------
     * RENDER
     * --------------------------------------------------
     */

    return (
        <div className="properties-content image-properties">

            {/* ==================================================
          IMAGE INFO
      ================================================== */}

            <section className="property-section image-properties__section">
                <h3>Изображение</h3>

                <p
                    className="property-file-name"
                    title={
                        element.name ||
                        element.fileName ||
                        'Изображение'
                    }
                >
                    {element.name ||
                        element.fileName ||
                        'Изображение'}
                </p>
            </section>


            {/* ==================================================
          POSITION / SIZE
      ================================================== */}

            <section className="property-section image-properties__section">
                <h3>Положение и размер</h3>

                <div className="controls-grid">

                    <NumberControl
                        label="X"
                        value={element.x}
                        onChange={(x) => update({ x })}
                    />

                    <NumberControl
                        label="Y"
                        value={element.y}
                        onChange={(y) => update({ y })}
                    />

                    <NumberControl
                        label="Ширина"
                        value={element.width}
                        min={24}
                        onChange={(width) =>
                            update({
                                width: Math.max(
                                    24,
                                    width,
                                ),
                            })
                        }
                    />

                    <NumberControl
                        label="Высота"
                        value={element.height}
                        min={24}
                        onChange={(height) =>
                            update({
                                height: Math.max(
                                    24,
                                    height,
                                ),
                            })
                        }
                    />

                    <NumberControl
                        label="Поворот"
                        value={
                            element.rotation || 0
                        }
                        min={-360}
                        max={360}
                        onChange={(rotation) =>
                            update({
                                rotation,
                            })
                        }
                    />

                    <NumberControl
                        label="Прозрачность"
                        value={opacity}
                        min={0}
                        max={100}
                        onChange={(value) =>
                            update({
                                opacity:
                                    value / 100,
                            })
                        }
                    />

                </div>
            </section>


            {/* ==================================================
          FIT / FILL
      ================================================== */}

            <section className="property-section image-properties__section">
                <h3>Заполнение</h3>

                <div className="image-fit-buttons">

                    <FitButton
                        active={fit === 'fit'}
                        onClick={() =>
                            setImageFit(
                                element.id,
                                'fit',
                            )
                        }
                    >
                        Вписать
                    </FitButton>

                    <FitButton
                        active={fit === 'fill'}
                        onClick={() =>
                            setImageFit(
                                element.id,
                                'fill',
                            )
                        }
                    >
                        Заполнить
                    </FitButton>

                </div>
            </section>


            {/* ==================================================
          CROP
      ================================================== */}

            {fit === 'fill' && (
                <section className="property-section image-properties__section">
                    <div className="image-section-heading">
                        <h3>Кадрирование</h3>

                        <button
                            type="button"
                            className="image-reset-button"
                            onClick={() =>
                                resetImageCrop(
                                    element.id,
                                )
                            }
                        >
                            Сбросить
                        </button>
                    </div>


                    <div className="image-crop-controls">

                        <RangeControl
                            label="Смещение X"
                            value={crop.x}
                            min={-500}
                            max={500}
                            step={1}
                            onChange={(value) =>
                                updateCrop(
                                    'x',
                                    value,
                                )
                            }
                        />

                        <RangeControl
                            label="Смещение Y"
                            value={crop.y}
                            min={-500}
                            max={500}
                            step={1}
                            onChange={(value) =>
                                updateCrop(
                                    'y',
                                    value,
                                )
                            }
                        />

                        <RangeControl
                            label="Масштаб"
                            value={crop.scale}
                            min={0.5}
                            max={3}
                            step={0.01}
                            formatValue={(value) =>
                                `${Math.round(
                                    value * 100,
                                )}%`
                            }
                            onChange={(value) =>
                                updateCrop(
                                    'scale',
                                    value,
                                )
                            }
                        />

                    </div>
                </section>
            )}


            {/* ==================================================
          FILTERS
      ================================================== */}

            <section className="property-section image-properties__section">

                <div className="image-section-heading">
                    <h3>Фильтры</h3>

                    <button
                        type="button"
                        className="image-reset-button"
                        onClick={() =>
                            resetImageFilters(
                                element.id,
                            )
                        }
                    >
                        Сбросить
                    </button>
                </div>


                <div className="filter-controls">

                    <RangeControl
                        label="Яркость"
                        value={filters.brightness}
                        min={-1}
                        max={1}
                        step={0.05}
                        formatValue={(value) =>
                            value.toFixed(2)
                        }
                        onChange={(value) =>
                            updateFilter(
                                'brightness',
                                value,
                            )
                        }
                    />


                    <RangeControl
                        label="Контраст"
                        value={filters.contrast}
                        min={-100}
                        max={100}
                        step={1}
                        onChange={(value) =>
                            updateFilter(
                                'contrast',
                                value,
                            )
                        }
                    />


                    <RangeControl
                        label="Насыщенность"
                        value={filters.saturation}
                        min={-1}
                        max={1}
                        step={0.05}
                        formatValue={(value) =>
                            value.toFixed(2)
                        }
                        onChange={(value) =>
                            updateFilter(
                                'saturation',
                                value,
                            )
                        }
                    />


                    <RangeControl
                        label="Размытие"
                        value={filters.blur}
                        min={0}
                        max={40}
                        step={1}
                        onChange={(value) =>
                            updateFilter(
                                'blur',
                                value,
                            )
                        }
                    />

                </div>
            </section>

        </div>
    );
}