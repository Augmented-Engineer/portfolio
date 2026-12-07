import { useMemo, useState } from 'react';
import './AssetPanel.scss';
import useEditor from '../../hooks/useEditor';
import templates from '../../data/templates';

const panelCopy = {
    Фото: [
        'Фотографии',
        'Загрузите изображения',
    ],
    Шаблоны: [
        'Шаблоны',
        'Начните с готового дизайна',
    ],
    Текст: [
        'Текст',
        'Добавляйте текстовые блоки',
    ],
    Фигуры: [
        'Фигуры',
        'Добавляйте базовые формы',
    ],
    Иконки: [
        'Иконки',
        'Добавляйте акценты',
    ],
    Слои: [
        'Слои',
        'Инструменты для вашей карточки',
    ],
};

const textPresets = [
    {
        title: 'Добавить заголовок',
        caption: 'Крупный текст',
        element: {
            type: 'text',
            name: 'Заголовок',
            text: 'НАЗВАНИЕ ТОВАРА',
            x: 100,
            y: 190,
            width: 880,
            fontFamily: 'Inter',
            fontSize: 76,
            fontStyle: 'bold',
            fill: '#1C1B25',
        },
    },
    {
        title: 'Добавить подзаголовок',
        caption: 'Акцентный текст',
        element: {
            type: 'text',
            name: 'Подзаголовок',
            text: 'НОВАЯ КОЛЛЕКЦИЯ',
            x: 100,
            y: 115,
            width: 700,
            fontFamily: 'Inter',
            fontSize: 25,
            fill: '#7357FF',
            letterSpacing: 3,
        },
    },
    {
        title: 'Добавить описание',
        caption: 'Основной текст',
        element: {
            type: 'text',
            name: 'Описание',
            text: 'Короткое описание вашего продукта',
            x: 100,
            y: 1020,
            width: 700,
            fontFamily: 'Inter',
            fontSize: 31,
            fill: '#4E4B55',
            lineHeight: 1.35,
        },
    },
];

const shapes = [
    {
        title: 'Прямоугольник',
        symbol: '□',
        element: {
            type: 'rectangle',
            name: 'Прямоугольник',
            x: 300,
            y: 450,
            width: 480,
            height: 220,
            fill: '#7357FF',
            cornerRadius: 24,
        },
    },
    {
        title: 'Круг',
        symbol: '●',
        element: {
            type: 'circle',
            name: 'Круг',
            x: 540,
            y: 650,
            radius: 160,
            fill: '#D9D3FF',
        },
    },
    {
        title: 'Эллипс',
        symbol: '⬭',
        element: {
            type: 'icon',
            name: 'Эллипс',
            x: 540,
            y: 650,
            data: 'M4 12C4 7.58 7.58 4 12 4C16.42 4 20 7.58 20 12C20 16.42 16.42 20 12 20C7.58 20 4 16.42 4 12Z',
            fill: '#7357FF',
            scaleX: 22,
            scaleY: 14,
        },
    },
    {
        title: 'Треугольник',
        symbol: '▲',
        element: {
            type: 'icon',
            name: 'Треугольник',
            x: 540,
            y: 650,
            data: 'M12 3L21 20H3L12 3Z',
            fill: '#7357FF',
            scaleX: 15,
            scaleY: 15,
        },
    },
    {
        title: 'Ромб',
        symbol: '◆',
        element: {
            type: 'icon',
            name: 'Ромб',
            x: 540,
            y: 650,
            data: 'M12 2L22 12L12 22L2 12L12 2Z',
            fill: '#D9D3FF',
            scaleX: 14,
            scaleY: 14,
        },
    },
    {
        title: 'Пятиугольник',
        symbol: '⬟',
        element: {
            type: 'icon',
            name: 'Пятиугольник',
            x: 540,
            y: 650,
            data: 'M12 2L21.5 8.9L17.9 20H6.1L2.5 8.9L12 2Z',
            fill: '#7357FF',
            scaleX: 14,
            scaleY: 14,
        },
    },
    {
        title: 'Шестиугольник',
        symbol: '⬢',
        element: {
            type: 'icon',
            name: 'Шестиугольник',
            x: 540,
            y: 650,
            data: 'M7 3.5H17L22 12L17 20.5H7L2 12L7 3.5Z',
            fill: '#D9D3FF',
            scaleX: 14,
            scaleY: 14,
        },
    },
    {
        title: 'Звезда',
        symbol: '★',
        element: {
            type: 'icon',
            name: 'Звезда',
            x: 540,
            y: 650,
            data: 'M12 2.4L14.9 8.3L21.5 9.2L16.7 13.8L17.9 20.4L12 17.3L6.1 20.4L7.3 13.8L2.5 9.2L9.1 8.3L12 2.4Z',
            fill: '#7357FF',
            scaleX: 14,
            scaleY: 14,
        },
    },
    {
        title: 'Стрелка',
        symbol: '➜',
        element: {
            type: 'icon',
            name: 'Стрелка',
            x: 540,
            y: 650,
            data: 'M3 10.5H15.5V6L21 12L15.5 18V13.5H3V10.5Z',
            fill: '#7357FF',
            scaleX: 16,
            scaleY: 13,
        },
    },
    {
        title: 'Плюс',
        symbol: '＋',
        element: {
            type: 'icon',
            name: 'Плюс',
            x: 540,
            y: 650,
            data: 'M10 3H14V10H21V14H14V21H10V14H3V10H10V3Z',
            fill: '#7357FF',
            scaleX: 12,
            scaleY: 12,
        },
    },
    {
        title: 'Крест',
        symbol: '✕',
        element: {
            type: 'icon',
            name: 'Крест',
            x: 540,
            y: 650,
            data: 'M5 3L12 10L19 3L21 5L14 12L21 19L19 21L12 14L5 21L3 19L10 12L3 5L5 3Z',
            fill: '#1C1B25',
            scaleX: 12,
            scaleY: 12,
        },
    },
    {
        title: 'Кольцо',
        symbol: '○',
        element: {
            type: 'icon',
            name: 'Кольцо',
            x: 540,
            y: 650,
            data: 'M12 3C16.97 3 21 7.03 21 12C21 16.97 16.97 21 12 21C7.03 21 3 16.97 3 12C3 7.03 7.03 3 12 3ZM12 7C9.24 7 7 9.24 7 12C7 14.76 9.24 17 12 17C14.76 17 17 14.76 17 12C17 9.24 14.76 7 12 7Z',
            fill: '#D9D3FF',
            fillRule: 'evenodd',
            scaleX: 14,
            scaleY: 14,
        },
    },
    {
        title: 'Облако',
        symbol: '☁',
        element: {
            type: 'icon',
            name: 'Облако',
            x: 540,
            y: 650,
            data: 'M7.2 18.5H17C19.76 18.5 22 16.26 22 13.5C22 10.94 20.08 8.82 17.61 8.52C16.84 5.9 14.41 4 11.54 4C8.03 4 5.15 6.83 5.07 10.32C2.78 10.75 1 12.77 1 15.2C1 18.01 3.28 20.3 6.1 20.3H7.2V18.5Z',
            fill: '#ECEDE0',
            scaleX: 15,
            scaleY: 13,
        },
    },
    {
        title: 'Сердце',
        symbol: '♥',
        element: {
            type: 'icon',
            name: 'Сердце',
            x: 540,
            y: 650,
            data: 'M12 20.5L3.7 12.7A5.4 5.4 0 0 1 11.2 5L12 5.8L12.8 5A5.4 5.4 0 0 1 20.3 12.7L12 20.5Z',
            fill: '#E96B83',
            scaleX: 16,
            scaleY: 16,
        },
    },
];

const icons = [
    {
        title: 'Звезда',
        symbol: '★',
        element: {
            type: 'icon',
            name: 'Звезда',
            x: 455,
            y: 560,
            data: 'M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.4z',
            fill: '#7357FF',
            scaleX: 14,
            scaleY: 14,
        },
    },
    {
        title: 'Сердце',
        symbol: '♥',
        element: {
            type: 'icon',
            name: 'Сердце',
            x: 450,
            y: 550,
            data: 'M12 20.5 3.7 12.7A5.4 5.4 0 0 1 11.2 5L12 5.8l.8-.8a5.4 5.4 0 0 1 7.5 7.7L12 20.5z',
            fill: '#E96B83',
            scaleX: 16,
            scaleY: 16,
        },
    },
    {
        title: 'Галочка',
        symbol: '✓',
        element: {
            type: 'icon',
            name: 'Галочка',
            x: 420,
            y: 560,
            data: 'M3 12.5L8.5 18L21 5.5',
            fill: 'none',
            fillEnabled: false,
            stroke: '#38A974',
            strokeWidth: 2.7,
            lineCap: 'round',
            lineJoin: 'round',
            scaleX: 17,
            scaleY: 17,
        },
    },
];

const createPresets = [
    { label: '4:5', width: 1080, height: 1350, caption: '1080 × 1350', kind: 'portrait' },
    { label: '1:1', width: 1080, height: 1080, caption: '1080 × 1080', kind: 'square' },
    { label: '1.91:1', width: 1200, height: 628, caption: '1200 × 628', kind: 'wide' },
    { label: '16:9', width: 1920, height: 1080, caption: '1920 × 1080', kind: 'landscape' },
];

const loadImageMetadata = (src) =>
    new Promise((resolve, reject) => {
        if (!src) {
            reject(new Error('Пустой источник изображения'));
            return;
        }

        const image = new Image();

        image.onload = () => {
            const width = Number(image.naturalWidth);
            const height = Number(image.naturalHeight);

            if (width > 0 && height > 0) {
                resolve({
                    width,
                    height,
                });
                return;
            }

            reject(
                new Error(
                    'Изображение имеет некорректные размеры',
                ),
            );
        };

        image.onerror = () => {
            reject(
                new Error(
                    'Не удалось загрузить изображение',
                ),
            );
        };

        image.src = src;
    });

const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () =>
            resolve(reader.result);

        reader.onerror = () =>
            reject(
                reader.error ||
                new Error(
                    'Не удалось прочитать файл',
                ),
            );

        reader.readAsDataURL(file);
    });

const getImageElementSize = (
    asset,
    maxSize = 720,
) => {
    const sourceWidth =
        Number(asset?.width) || 1080;

    const sourceHeight =
        Number(asset?.height) || 1080;

    const scale = Math.min(
        1,
        maxSize / Math.max(
            sourceWidth,
            sourceHeight,
        ),
    );

    return {
        width: Math.max(
            24,
            Math.round(sourceWidth * scale),
        ),
        height: Math.max(
            24,
            Math.round(sourceHeight * scale),
        ),
    };
};

function TemplatePreview({ template }) {
    const width =
        Number(template?.width) || 1080;
    const height =
        Number(template?.height) || 1350;

    const slide =
        template?.slides?.[0];

    const elements =
        slide?.elements || [];

    const background =
        template?.background || '#FFFFFF';

    const renderElement = (
        element,
        index,
    ) => {
        if (
            element?.visible === false
        ) {
            return null;
        }

        const x =
            Number(element.x) || 0;
        const y =
            Number(element.y) || 0;

        const commonStyle = {
            position: 'absolute',
            left: `${(x / width) * 100}%`,
            top: `${(y / height) * 100}%`,
            opacity:
                element.opacity ?? 1,
            transform: `rotate(${Number(element.rotation) || 0}deg)`,
            transformOrigin: 'center center',
            pointerEvents: 'none',
        };

        if (
            element.type === 'text'
        ) {
            const fontSize =
                Number(element.fontSize) || 16;

            return (
                <div
                    key={
                        element.id ||
                        `text-${index}`
                    }
                    className="template-preview__text"
                    style={{
                        ...commonStyle,
                        width: `${((Number(element.width) || 300) / width) * 100}%`,
                        color:
                            element.fill ||
                            '#1C1B25',
                        fontFamily:
                            element.fontFamily ||
                            'Inter, sans-serif',
                        fontSize: `${(fontSize / width) * 100}cqw`,
                        fontWeight:
                            element.fontStyle ===
                            'bold'
                                ? 700
                                : 400,
                        lineHeight:
                            element.lineHeight ||
                            1.2,
                        letterSpacing:
                            element.letterSpacing
                                ? `${(Number(element.letterSpacing) / width) * 100}cqw`
                                : undefined,
                        textAlign:
                            element.align ||
                            'left',
                        whiteSpace: 'pre-wrap',
                        overflow: 'hidden',
                    }}
                >
                    {element.text}
                </div>
            );
        }

        if (
            element.type ===
            'rectangle'
        ) {
            return (
                <div
                    key={
                        element.id ||
                        `rect-${index}`
                    }
                    style={{
                        ...commonStyle,
                        width: `${((Number(element.width) || 100) / width) * 100}%`,
                        height: `${((Number(element.height) || 100) / height) * 100}%`,
                        background:
                            element.fill ||
                            '#7357FF',
                        borderRadius: `${((Number(element.cornerRadius) || 0) / width) * 100}%`,
                        border:
                            element.stroke
                                ? `1px solid ${element.stroke}`
                                : undefined,
                        boxSizing: 'border-box',
                    }}
                />
            );
        }

        if (
            element.type ===
            'circle'
        ) {
            const radius =
                Number(element.radius) || 50;

            return (
                <div
                    key={
                        element.id ||
                        `circle-${index}`
                    }
                    style={{
                        ...commonStyle,
                        width: `${((radius * 2) / width) * 100}%`,
                        height: `${((radius * 2) / height) * 100}%`,
                        marginLeft: `${((-radius) / width) * 100}%`,
                        marginTop: `${((-radius) / height) * 100}%`,
                        borderRadius: '50%',
                        background:
                            element.fill ||
                            '#D9D3FF',
                        border:
                            element.stroke
                                ? `1px solid ${element.stroke}`
                                : undefined,
                        boxSizing: 'border-box',
                    }}
                />
            );
        }

        if (
            element.type ===
            'icon'
        ) {
            const scaleX =
                Number(element.scaleX) ||
                1;
            const scaleY =
                Number(element.scaleY) ||
                1;

            return (
                <svg
                    key={
                        element.id ||
                        `icon-${index}`
                    }
                    className="template-preview__icon"
                    style={{
                        ...commonStyle,
                        width: `${(24 * scaleX / width) * 100}%`,
                        height: `${(24 * scaleY / height) * 100}%`,
                        overflow: 'visible',
                    }}
                    viewBox="0 0 24 24"
                    preserveAspectRatio="none"
                >
                    <path
                        d={element.data}
                        fill={
                            element.fill ||
                            'none'
                        }
                        stroke={
                            element.stroke ||
                            'none'
                        }
                        strokeWidth={
                            element.strokeWidth ||
                            1
                        }
                    />
                </svg>
            );
        }

        if (
            element.type ===
            'image'
        ) {
            return (
                <img
                    key={
                        element.id ||
                        `image-${index}`
                    }
                    src={
                        element.src ||
                        element.dataUrl
                    }
                    alt=""
                    className="template-preview__image"
                    style={{
                        ...commonStyle,
                        width: `${((Number(element.width) || 100) / width) * 100}%`,
                        height: `${((Number(element.height) || 100) / height) * 100}%`,
                        objectFit:
                            'cover',
                        display: 'block',
                    }}
                />
            );
        }

        return null;
    };

    return (
        <span
            className="template-preview"
            style={{
                aspectRatio: `${width} / ${height}`,
                background,
            }}
        >
            <span className="template-preview__canvas">
                {elements.map(
                    renderElement,
                )}
            </span>
        </span>
    );
}

export default function AssetPanel({
                                       section,
                                       onClose,
                                       isMobile,
                                   }) {
    const [title, subtitle] =
    panelCopy[section] || [
        section,
        'Инструменты для вашей карточки',
    ];

    const [projectName, setProjectName] =
        useState('Мой проект');

    const [projectWidth, setProjectWidth] =
        useState(1080);

    const [projectHeight, setProjectHeight] =
        useState(1350);

    const [projectBackground, setProjectBackground] =
        useState('#FFFFFF');

    const projectRatio = useMemo(() => {
        const width = Number(projectWidth);
        const height = Number(projectHeight);

        if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
            return '1080 / 1350';
        }

        return `${width} / ${height}`;
    }, [projectWidth, projectHeight]);

    const handleCreateProject = () => {
        const width = Math.round(Number(projectWidth));
        const height = Math.round(Number(projectHeight));

        if (!Number.isFinite(width) || !Number.isFinite(height)) {
            return;
        }

        if (width < 64 || width > 8000 || height < 64 || height > 8000) {
            return;
        }

        createBlankProject({
            name: projectName.trim() || 'Мой проект',
            width,
            height,
            background: projectBackground,
        });
    };

    const setPreset = (width, height) => {
        setProjectWidth(width);
        setProjectHeight(height);
    };

    const isCreateSizeValid =
        Number.isFinite(Number(projectWidth)) &&
        Number.isFinite(Number(projectHeight)) &&
        Number(projectWidth) >= 64 &&
        Number(projectWidth) <= 8000 &&
        Number(projectHeight) >= 64 &&
        Number(projectHeight) <= 8000;

    const activePreset = createPresets.find(
        (preset) =>
            Number(projectWidth) === preset.width &&
            Number(projectHeight) === preset.height,
    );

    const {
        assets,
        addAssets,
        addImageElement,
        addElement,
        createBlankProject,
        loadTemplate,
        project,
        updateProject,
    } = useEditor();

    const safeAssets = Array.isArray(
        assets,
    )
        ? assets
        : [];

    const handleUpload = async (
        event,
    ) => {
        const files = Array.from(
            event.target.files || [],
        );

        if (!files.length) {
            return;
        }

        try {
            const imageFiles =
                files.filter(
                    (file) =>
                        file.type?.startsWith(
                            'image/',
                        ),
                );

            if (!imageFiles.length) {
                return;
            }

            const newAssets =
                await Promise.all(
                    imageFiles.map(
                        async (file) => {
                            /*
                             * Data URL является постоянным источником
                             * изображения. Object URL здесь больше
                             * не используем: он временный и после
                             * перезагрузки проекта становится недействительным.
                             */
                            const dataUrl =
                                await readFileAsDataUrl(
                                    file,
                                );

                            const metadata =
                                await loadImageMetadata(
                                    dataUrl,
                                );

                            return {
                                id:
                                    'asset-' +
                                    (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8); return v.toString(16); })),

                                name: file.name,

                                /*
                                 * src = dataUrl — канонический источник.
                                 * dataUrl оставляем для совместимости
                                 * со старыми ассетами.
                                 */
                                src: dataUrl,
                                dataUrl,

                                ...metadata,
                            };
                        },
                    ),
                );

            addAssets(newAssets);
        } catch (error) {
            console.error(
                'Не удалось загрузить изображения:',
                error,
            );
        } finally {
            event.target.value = '';
        }
    };

    const startDrag = (
        event,
        asset,
    ) => {
        event.dataTransfer.setData(
            'application/cardcraft-asset',
            JSON.stringify(asset),
        );

        event.dataTransfer.effectAllowed =
            'copy';
    };

    const placeAsset = (
        asset,
    ) => {
        const canvasWidth =
            Number(project?.width) ||
            1080;

        const canvasHeight =
            Number(project?.height) ||
            1350;

        const {
            width,
            height,
        } = getImageElementSize(
            asset,
        );

        const source =
            asset?.dataUrl ||
            asset?.src;

        if (!source) {
            return;
        }

        addImageElement({
            ...asset,
            type: 'image',
            src: source,

            width,
            height,

            /*
             * x/y — левый верхний угол элемента.
             * Поэтому центрируем уже с учётом размеров.
             */
            x: Math.round(
                (canvasWidth - width) / 2,
            ),
            y: Math.round(
                (canvasHeight - height) / 2,
            ),

            fit: 'fill',
        });
    };

    let content;

    if (section === 'Слои') {
        content = null;
    } else if (section === 'Создать') {
        content = (
            <div className="create-project">
                <div className="create-project__preview-card">
                    <div
                        className="create-project__preview"
                        style={{
                            aspectRatio: projectRatio,
                            backgroundColor: projectBackground,
                        }}
                    >
                        <span className="create-project__preview-label">
                            ПРЕДПРОСМОТР
                        </span>

                        <span className="create-project__preview-size">
                            {Number(projectWidth) || 0}
                            {' × '}
                            {Number(projectHeight) || 0}
                        </span>
                    </div>

                    <div className="create-project__preview-meta">
                        <div>
                            <strong>
                                {activePreset?.label || 'Свой размер'}
                            </strong>
                            <span>
                                {isCreateSizeValid
                                    ? 'Готово к созданию'
                                    : 'Проверьте размеры'}
                            </span>
                        </div>

                        <span
                            className="create-project__preview-dot"
                            style={{
                                backgroundColor: projectBackground,
                            }}
                        />
                    </div>
                </div>

                <div className="create-project__section">
                    <div className="create-project__section-title">
                        Основные настройки
                    </div>

                    <label className="create-project__field create-project__field--full">
                        <span>Название</span>
                        <input
                            type="text"
                            value={projectName}
                            onChange={(event) =>
                                setProjectName(event.target.value)
                            }
                            placeholder="Мой проект"
                        />
                    </label>

                    <div className="create-project__dimensions">
                        <label className="create-project__field">
                            <span>Ширина</span>
                            <div className="create-project__input-wrap">
                                <input
                                    type="number"
                                    min="64"
                                    max="8000"
                                    step="1"
                                    value={projectWidth}
                                    onChange={(event) =>
                                        setProjectWidth(event.target.value)
                                    }
                                    aria-invalid={!isCreateSizeValid}
                                />
                                <em>px</em>
                            </div>
                        </label>

                        <span className="create-project__dimensions-x">×</span>

                        <label className="create-project__field">
                            <span>Высота</span>
                            <div className="create-project__input-wrap">
                                <input
                                    type="number"
                                    min="64"
                                    max="8000"
                                    step="1"
                                    value={projectHeight}
                                    onChange={(event) =>
                                        setProjectHeight(event.target.value)
                                    }
                                    aria-invalid={!isCreateSizeValid}
                                />
                                <em>px</em>
                            </div>
                        </label>
                    </div>

                    <label className="create-project__field create-project__field--full">
                        <span>Фон</span>
                        <span className="create-project__color-control">
                            <span
                                className="create-project__color-swatch"
                                style={{
                                    backgroundColor: projectBackground,
                                }}
                            />
                            <span className="create-project__color-value">
                                {projectBackground.toUpperCase()}
                            </span>
                            <input
                                type="color"
                                value={projectBackground}
                                onChange={(event) =>
                                    setProjectBackground(event.target.value)
                                }
                                aria-label="Цвет фона"
                            />
                        </span>
                    </label>
                </div>

                <div className="create-project__section create-project__section--presets">
                    <div className="create-project__section-heading">
                        <div>
                            <span className="create-project__section-title">
                                Формат
                            </span>
                            <small>Быстрый выбор размера</small>
                        </div>
                    </div>

                    <div className="create-project__presets">
                        {createPresets.map((preset) => (
                            <button
                                key={preset.label}
                                type="button"
                                className={
                                    activePreset?.label === preset.label
                                        ? 'is-active'
                                        : ''
                                }
                                onClick={() =>
                                    setPreset(
                                        preset.width,
                                        preset.height,
                                    )
                                }
                                aria-pressed={
                                    activePreset?.label === preset.label
                                }
                            >
                                <span
                                    className={
                                        `create-project__preset-icon create-project__preset-icon--${preset.kind}`
                                    }
                                />
                                <span className="create-project__preset-copy">
                                    <strong>{preset.label}</strong>
                                    <small>{preset.caption}</small>
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                <p className="create-project__hint">
                    Можно выбрать готовый формат или указать собственный размер.
                </p>

                <button
                    type="button"
                    className="create-project__submit"
                    onClick={handleCreateProject}
                    disabled={!isCreateSizeValid}
                >
                    Создать проект
                </button>
            </div>
        );
    }


    else if (section === 'Шаблоны') {
        content = (
            <div className="template-list">
                {templates.map(
                    (template) => (
                        <button
                            className="template-card"
                            type="button"
                            key={template.id}
                            onClick={() =>
                                loadTemplate(
                                    template,
                                )
                            }
                        >
                            <TemplatePreview
                                template={
                                    template
                                }
                            />

                            <span className="template-card__meta">
                            <strong>
                                {template.name}
                            </strong>

                            <small>
                                {template.category}
                            </small>
                        </span>
                        </button>
                    ),
                )}
            </div>
        );
    }

    else if (section === 'Текст') {
        content = (
            <div className="insert-list">
                {textPresets.map(
                    (preset) => (
                        <button
                            type="button"
                            className="insert-card"
                            key={preset.title}
                            onClick={() =>
                                addElement(
                                    preset.element,
                                )
                            }
                        >
                            <strong>
                                {preset.title}
                            </strong>

                            <small>
                                {preset.caption}
                            </small>
                        </button>
                    ),
                )}
            </div>
        );
    }

    else if (section === 'Фигуры') {
        content = (
            <div className="shape-grid">
                {shapes.map(
                    (shape) => (
                        <button
                            type="button"
                            className="shape-card"
                            key={shape.title}
                            onClick={() =>
                                addElement(
                                    shape.element,
                                )
                            }
                        >
              <span>
                {shape.symbol}
              </span>

                            <small>
                                {shape.title}
                            </small>
                        </button>
                    ),
                )}
            </div>
        );
    }

    else if (section === 'Иконки') {
        content = (
            <div className="shape-grid">
                {icons.map(
                    (icon) => (
                        <button
                            type="button"
                            className="shape-card"
                            key={icon.title}
                            onClick={() =>
                                addElement(
                                    icon.element,
                                )
                            }
                        >
              <span>
                {icon.symbol}
              </span>

                            <small>
                                {icon.title}
                            </small>
                        </button>
                    ),
                )}
            </div>
        );
    }

    else if (section === 'Элементы') {
        content = (
            <div className="insert-list">
                <button
                    type="button"
                    className="insert-card"
                    onClick={() =>
                        addElement(
                            textPresets[0].element,
                        )
                    }
                >
                    <strong>
                        Текстовый блок
                    </strong>

                    <small>
                        Добавить заголовок
                    </small>
                </button>

                <button
                    type="button"
                    className="insert-card"
                    onClick={() =>
                        addElement(
                            shapes[0].element,
                        )
                    }
                >
                    <strong>
                        Фигура
                    </strong>

                    <small>
                        Добавить прямоугольник
                    </small>
                </button>

                <button
                    type="button"
                    className="insert-card"
                    onClick={() =>
                        addElement(
                            icons[0].element,
                        )
                    }
                >
                    <strong>
                        Иконка
                    </strong>

                    <small>
                        Добавить звезду
                    </small>
                </button>
            </div>
        );
    }

    else if (section === 'Фон') {
        const colors = [
            '#FFFFFF',
            '#ECEDE0',
            '#F5E5DA',
            '#D9D3FF',
            '#1C1B25',
        ];

        const currentBackground =
            project?.background ||
            '#FFFFFF';

        content = (
            <div className="background-picker">
                <p>
                    Выберите цвет фона
                </p>

                <div className="background-picker__presets">
                    {colors.map(
                        (color) => (
                            <button
                                type="button"
                                aria-label={
                                    'Фон ' + color
                                }
                                key={color}
                                className={
                                    currentBackground.toUpperCase() ===
                                    color.toUpperCase()
                                        ? 'is-active'
                                        : ''
                                }
                                onClick={() =>
                                    updateProject({
                                        background:
                                        color,
                                    })
                                }
                                style={{
                                    backgroundColor:
                                    color,
                                }}
                            />
                        ),
                    )}
                </div>

                <label
                    className={
                        currentBackground.toUpperCase() !==
                        colors.map((color) => color.toUpperCase()).find(
                            (color) =>
                                color ===
                                currentBackground.toUpperCase(),
                        )
                            ? 'background-picker__custom is-active'
                            : 'background-picker__custom'
                    }
                >
                    <span
                        className="background-picker__custom-swatch"
                        style={{
                            backgroundColor:
                            currentBackground,
                        }}
                    />

                    <span className="background-picker__custom-copy">
                        <strong>Свой цвет</strong>
                        <small>
                            {currentBackground.toUpperCase()}
                        </small>
                    </span>

                    <input
                        type="color"
                        value={currentBackground}
                        onChange={(event) =>
                            updateProject({
                                background:
                                event.target.value,
                            })
                        }
                        aria-label="Выбрать свой цвет фона"
                    />
                </label>
            </div>
        );
    }

    else if (section === 'Фото') {
        content = (
            <>
                <label className="upload-card">
                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={
                            handleUpload
                        }
                    />

                    <span className="upload-card__plus">
            +
          </span>

                    <strong>
                        Загрузить
                    </strong>

                    <small>
                        PNG, JPG, WEBP
                    </small>
                </label>

                <div className="asset-panel__caption">
          <span>
            Загруженные файлы
          </span>

                    <span>
            {safeAssets.length}
          </span>
                </div>

                {safeAssets.length ? (
                    <div className="asset-grid">
                        {safeAssets.map(
                            (asset) => (
                                <button
                                    key={asset.id}
                                    type="button"
                                    className="asset-preview"
                                    draggable
                                    onDragStart={(
                                        event,
                                    ) =>
                                        startDrag(
                                            event,
                                            asset,
                                        )
                                    }
                                    onClick={() =>
                                        placeAsset(
                                            asset,
                                        )
                                    }
                                    aria-label={
                                        'Добавить ' +
                                        asset.name
                                    }
                                    title={asset.name}
                                >
                  <span className="asset-preview__image">
                    <img
                        src={
                            asset.dataUrl ||
                            asset.src
                        }
                        alt=""
                    />
                  </span>

                                    <span className="asset-preview__name">
                    {asset.name}
                  </span>
                                </button>
                            ),
                        )}
                    </div>
                ) : (
                    <div className="assets-empty">
                        Перетащите фото на холст
                        или нажмите на него
                        после загрузки.
                    </div>
                )}
            </>
        );
    }

    else {
        content = (
            <div className="panel-empty">
                <span>▤</span>

                <strong>
                    Файлы проекта
                </strong>

                <p>
                    Все загруженные
                    изображения доступны
                    в разделе «Фото».
                </p>
            </div>
        );
    }

    return (
        <section className="asset-panel">
            <div className="panel-heading">
                <div>
                    <h2 title={title}>
                        {title}
                    </h2>

                    <p title={subtitle}>
                        {subtitle}
                    </p>
                </div>

                <button
                    type="button"
                    className="panel-close-button"
                    aria-label="Закрыть панель"
                    title="Закрыть панель"
                    onClick={onClose}
                >
                    ×
                </button>
            </div>

            <div className="asset-panel__content">
                {content}
                
            </div>
        </section>
    );
}
