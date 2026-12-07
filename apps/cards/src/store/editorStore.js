import { create } from 'zustand';

const DEFAULT_PROJECT = {
    id: 'project-1',
    name: 'Мой проект',

    width: 1080,
    height: 1350,

    background: '#FFFFFF',

    slides: [
        {
            id: 'slide-1',
            name: 'Главная',
            elements: [],
        },
    ],

    assets: [],
};

const DEFAULT_CROP = {
    x: 0,
    y: 0,
    scale: 1,
};

const DEFAULT_FILTERS = {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    blur: 0,
};

const createId = (prefix = 'element') => {
    if (
        typeof crypto !== 'undefined' &&
        typeof crypto.randomUUID === 'function'
    ) {
        return `${prefix}-${(typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8); return v.toString(16); }))}`;
    }

    return `${prefix}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 9)}`;
};

const clone = (value) => {
    if (
        typeof structuredClone === 'function'
    ) {
        return structuredClone(value);
    }

    return JSON.parse(
        JSON.stringify(value),
    );
};

const createDefaultCrop = () => ({
    ...DEFAULT_CROP,
});

const createDefaultFilters = () => ({
    ...DEFAULT_FILTERS,
});

const createDefaultSlide = ({
                                name = 'Новый слайд',
                                elements = [],
                            } = {}) => ({
    id: createId('slide'),
    name,
    elements: clone(elements),
});

const createDefaultImage = ({
                                src,
                                x = 100,
                                y = 100,
                                width = 400,
                                height = 400,
                            } = {}) => ({
    id: createId('image'),

    type: 'image',

    src,

    x,
    y,

    width,
    height,

    rotation: 0,

    opacity: 1,

    visible: true,
    locked: false,

    fit: 'fill',

    crop: createDefaultCrop(),

    filters: createDefaultFilters(),
});

const createDefaultText = ({
                               text = 'Новый текст',
                               x = 100,
                               y = 100,
                           } = {}) => ({
    id: createId('text'),

    type: 'text',

    text,

    x,
    y,

    width: 500,

    fontFamily: 'Inter',
    fontSize: 64,
    fontWeight: 700,

    fill: '#171719',

    align: 'left',

    rotation: 0,

    opacity: 1,

    visible: true,
    locked: false,
});

const createDefaultRectangle = ({
                                    x = 100,
                                    y = 100,
                                    width = 300,
                                    height = 120,
                                } = {}) => ({
    id: createId('rectangle'),

    type: 'rectangle',

    x,
    y,

    width,
    height,

    fill: '#7357FF',

    cornerRadius: 20,

    rotation: 0,

    opacity: 1,

    visible: true,
    locked: false,
});

const createDefaultCircle = ({
                                 x = 200,
                                 y = 200,
                                 radius = 100,
                             } = {}) => ({
    id: createId('circle'),

    type: 'circle',

    x,
    y,

    radius,

    fill: '#7357FF',

    opacity: 1,

    visible: true,
    locked: false,
});

const normalizeProject = (
    project = {},
) => {
    const slides =
        Array.isArray(project.slides) &&
        project.slides.length
            ? project.slides
            : clone(
                DEFAULT_PROJECT.slides,
            );

    return {
        ...clone(DEFAULT_PROJECT),

        ...clone(project),

        slides: slides.map(
            (slide, index) => ({
                id:
                    slide.id ||
                    `slide-${index + 1}`,

                name:
                    slide.name ||
                    `Слайд ${index + 1}`,

                elements:
                    Array.isArray(
                        slide.elements,
                    )
                        ? slide.elements
                        : [],
            }),
        ),

        assets: Array.isArray(
            project.assets,
        )
            ? project.assets
            : [],
    };
};

const MAX_HISTORY = 100;

const undoStack = [];
const redoStack = [];
let historyActionInProgress = false;

const clearHistory = () => {
    undoStack.length = 0;
    redoStack.length = 0;
};

const createHistorySnapshot = (state) => ({
    project: clone(state.project),
    activeSlideId: state.activeSlideId,
});

const useEditorStore = create(
    (set, get) => ({
        /*
         * ==================================================
         * INITIAL STATE
         * ==================================================
         */

        project:
            clone(DEFAULT_PROJECT),

        activeSlideId:
        DEFAULT_PROJECT.slides[0].id,

        selectedElementId: null,

        /*
         * ==================================================
         * HISTORY
         * ==================================================
         */

        undo: () => {
            if (!undoStack.length) {
                return;
            }

            const current = createHistorySnapshot(get());
            const previous = undoStack.pop();

            redoStack.push(current);

            historyActionInProgress = true;

            set({
                project: clone(previous.project),
                activeSlideId: previous.activeSlideId,
                selectedElementId: null,
            });

            historyActionInProgress = false;
        },

        redo: () => {
            if (!redoStack.length) {
                return;
            }

            const current = createHistorySnapshot(get());
            const next = redoStack.pop();

            undoStack.push(current);

            historyActionInProgress = true;

            set({
                project: clone(next.project),
                activeSlideId: next.activeSlideId,
                selectedElementId: null,
            });

            historyActionInProgress = false;
        },

        canUndo: () => undoStack.length > 0,
        canRedo: () => redoStack.length > 0,

        clearHistory,

        /*
         * ==================================================
         * PROJECT
         * ==================================================
         */

        updateProject: (changes) => {
            set((state) => ({
                project: {
                    ...state.project,
                    ...clone(changes),
                },
            }));
        },
        /*
         * ==================================================
         * ASSETS
         * ==================================================
         */

        addAssets: (
            newAssets,
        ) => {
            if (
                !Array.isArray(newAssets) ||
                newAssets.length === 0
            ) {
                return;
            }

            set((state) => {
                const currentAssets =
                    Array.isArray(
                        state.project?.assets,
                    )
                        ? state.project.assets
                        : [];

                /*
                 * Не добавляем дубликаты по ID.
                 */
                const existingIds =
                    new Set(
                        currentAssets.map(
                            (asset) =>
                                asset.id,
                        ),
                    );

                const assetsToAdd =
                    newAssets.filter(
                        (asset) =>
                            asset &&
                            asset.id &&
                            !existingIds.has(
                                asset.id,
                            ),
                    );

                if (
                    assetsToAdd.length === 0
                ) {
                    return state;
                }

                return {
                    project: {
                        ...state.project,

                        assets: [
                            ...currentAssets,
                            ...clone(
                                assetsToAdd,
                            ),
                        ],
                    },
                };
            });
        },
        /*
         * ==================================================
         * HYDRATE PROJECT
         * ==================================================
         */

        hydrateProject: (project) => {
            if (!project) {
                return;
            }

            const normalized =
                normalizeProject(project);

            set({
                project: normalized,

                activeSlideId:
                    normalized.slides[0]?.id ||
                    null,

                selectedElementId: null,
            });

            clearHistory();
        },

        /*
         * ==================================================
         * CREATE BLANK PROJECT
         * ==================================================
         */

        createBlankProject: ({
                                 name = 'Мой проект',
                                 width = 1080,
                                 height = 1350,
                                 background = '#FFFFFF',
                             } = {}) => {
            const slide = {
                id: createId('slide'),
                name: 'Главная',
                elements: [],
            };

            const project = {
                id: createId('project'),

                name,

                width,
                height,

                background,

                slides: [slide],

                assets: [],
            };

            set({
                project,

                activeSlideId: slide.id,

                selectedElementId: null,
            });

            return project;
        },

        /*
         * ==================================================
         * LOAD TEMPLATE
         * ==================================================
         */

        loadTemplate: (
            template,
        ) => {
            if (!template) {
                return;
            }

            const project = normalizeProject(
                template,
            );

            project.id = createId(
                'project',
            );

            project.slides =
                project.slides.map(
                    (slide) => ({
                        ...slide,

                        id: createId(
                            'slide',
                        ),

                        elements:
                            slide.elements.map(
                                (element) => ({
                                    ...clone(element),

                                    id: createId(
                                        element.type ||
                                        'element',
                                    ),
                                }),
                            ),
                    }),
                );

            set({
                project,

                activeSlideId:
                    project.slides[0]?.id ||
                    null,

                selectedElementId: null,
            });
        },

        /*
         * ==================================================
         * SLIDES
         * ==================================================
         */

        setActiveSlide: (
            slideId,
        ) => {
            const slide =
                get().project.slides.find(
                    (item) =>
                        item.id === slideId,
                );

            if (!slide) {
                return;
            }

            set({
                activeSlideId: slideId,

                selectedElementId: null,
            });
        },

        addSlide: ({
                       name = 'Новый слайд',
                       elements = [],
                   } = {}) => {
            const slide =
                createDefaultSlide({
                    name,
                    elements,
                });

            set((state) => ({
                project: {
                    ...state.project,

                    slides: [
                        ...state.project.slides,
                        slide,
                    ],
                },

                activeSlideId: slide.id,

                selectedElementId: null,
            }));

            return slide.id;
        },

        renameSlide: (
            slideId,
            name,
        ) => {
            set((state) => ({
                project: {
                    ...state.project,

                    slides:
                        state.project.slides.map(
                            (slide) =>
                                slide.id === slideId
                                    ? {
                                        ...slide,

                                        name:
                                            name?.trim() ||
                                            slide.name,
                                    }
                                    : slide,
                        ),
                },
            }));
        },

        duplicateSlide: (
            slideId,
        ) => {
            const {
                project,
            } = get();

            const index =
                project.slides.findIndex(
                    (slide) =>
                        slide.id === slideId,
                );

            if (index === -1) {
                return null;
            }

            const source =
                project.slides[index];

            const duplicated = {
                id: createId('slide'),

                name: `${source.name} копия`,

                elements:
                    source.elements.map(
                        (element) => ({
                            ...clone(element),

                            id: createId(
                                element.type ||
                                'element',
                            ),
                        }),
                    ),
            };

            const slides = [
                ...project.slides.slice(
                    0,
                    index + 1,
                ),

                duplicated,

                ...project.slides.slice(
                    index + 1,
                ),
            ];

            set({
                project: {
                    ...project,
                    slides,
                },

                activeSlideId:
                duplicated.id,

                selectedElementId: null,
            });

            return duplicated.id;
        },

        deleteSlide: (
            slideId,
        ) => {
            const {
                project,
                activeSlideId,
            } = get();

            if (
                project.slides.length <=
                1
            ) {
                return;
            }

            const index =
                project.slides.findIndex(
                    (slide) =>
                        slide.id === slideId,
                );

            if (index === -1) {
                return;
            }

            const slides =
                project.slides.filter(
                    (slide) =>
                        slide.id !== slideId,
                );

            let nextActiveSlideId =
                activeSlideId;

            if (
                activeSlideId ===
                slideId
            ) {
                nextActiveSlideId =
                    slides[
                        Math.max(
                            0,
                            index - 1,
                        )
                        ]?.id || slides[0]?.id;
            }

            set({
                project: {
                    ...project,
                    slides,
                },

                activeSlideId:
                nextActiveSlideId,

                selectedElementId: null,
            });
        },

        /*
         * ==================================================
         * ACTIVE SLIDE
         * ==================================================
         */

        getActiveSlide: () => {
            const {
                project,
                activeSlideId,
            } = get();

            return (
                project.slides.find(
                    (slide) =>
                        slide.id ===
                        activeSlideId,
                ) || null
            );
        },

        /*
         * ==================================================
         * SELECTION
         * ==================================================
         */

        setSelectedElement: (
            elementId,
        ) => {
            if (!elementId) {
                set({
                    selectedElementId: null,
                });

                return;
            }

            const element =
                get().getElement(
                    elementId,
                );

            if (!element) {
                set({
                    selectedElementId: null,
                });

                return;
            }

            /*
             * Locked элемент можно выбрать.
             * LOCK влияет только на возможность редактирования:
             * drag / transform / resize / rotate.
             *
             * Невидимый элемент выбрать нельзя.
             */
            if (
                element.visible === false
            ) {
                set({
                    selectedElementId: null,
                });

                return;
            }

            set({
                selectedElementId:
                elementId,
            });
        },

        /*
         * ==================================================
         * ELEMENTS
         * ==================================================
         */

        getElement: (
            elementId,
        ) => {
            const slide =
                get().getActiveSlide();

            if (!slide) {
                return null;
            }

            return (
                slide.elements.find(
                    (element) =>
                        element.id ===
                        elementId,
                ) || null
            );
        },

        addElement: (
            element,
        ) => {
            if (!element) {
                return null;
            }

            const normalizedElement = {
                id:
                    element.id ||
                    createId(
                        element.type ||
                        'element',
                    ),

                visible:
                    element.visible ??
                    true,

                locked:
                    element.locked ??
                    false,

                opacity:
                    element.opacity ??
                    1,

                rotation:
                    element.rotation ??
                    0,

                ...clone(element),
            };

            const {
                activeSlideId,
            } = get();

            set((state) => ({
                project: {
                    ...state.project,

                    slides:
                        state.project.slides.map(
                            (slide) =>
                                slide.id ===
                                activeSlideId
                                    ? {
                                        ...slide,

                                        elements: [
                                            ...slide.elements,
                                            normalizedElement,
                                        ],
                                    }
                                    : slide,
                        ),
                },

                selectedElementId:
                normalizedElement.id,
            }));

            return normalizedElement.id;
        },

        addImageElement: (
            options,
        ) => {
            const image =
                createDefaultImage(
                    options,
                );

            return get().addElement(
                image,
            );
        },

        addTextElement: (
            options,
        ) => {
            const text =
                createDefaultText(
                    options,
                );

            return get().addElement(
                text,
            );
        },

        addRectangleElement: (
            options,
        ) => {
            const rectangle =
                createDefaultRectangle(
                    options,
                );

            return get().addElement(
                rectangle,
            );
        },

        addCircleElement: (
            options,
        ) => {
            const circle =
                createDefaultCircle(
                    options,
                );

            return get().addElement(
                circle,
            );
        },

        updateElement: (
            elementId,
            changes,
        ) => {
            if (!elementId) {
                return;
            }

            const {
                activeSlideId,
            } = get();

            set((state) => ({
                project: {
                    ...state.project,

                    slides:
                        state.project.slides.map(
                            (slide) =>
                                slide.id ===
                                activeSlideId
                                    ? {
                                        ...slide,

                                        elements:
                                            slide.elements.map(
                                                (element) =>
                                                    element.id ===
                                                    elementId
                                                        ? {
                                                            ...element,

                                                            ...clone(
                                                                changes,
                                                            ),
                                                        }
                                                        : element,
                                            ),
                                    }
                                    : slide,
                        ),
                },
            }));
        },

        updateElementPosition: (
            elementId,
            position,
        ) => {
            get().updateElement(
                elementId,
                {
                    x: position.x,
                    y: position.y,
                },
            );
        },

        updateElementSize: (
            elementId,
            size,
        ) => {
            get().updateElement(
                elementId,
                {
                    width: size.width,
                    height: size.height,
                },
            );
        },
        /*
         * ==================================================
         * DELETE ELEMENT
         * ==================================================
         */

        deleteElement: (
            elementId,
        ) => {
            if (!elementId) {
                return;
            }

            const {
                activeSlideId,
                selectedElementId,
            } = get();

            if (!activeSlideId) {
                return;
            }

            const slide =
                get().getActiveSlide();

            if (!slide) {
                return;
            }

            const element =
                slide.elements.find(
                    (item) =>
                        item.id === elementId,
                );

            if (!element) {
                return;
            }

            /*
             * Удаляем элемент только из активного слайда.
             */
            set((state) => ({
                project: {
                    ...state.project,

                    slides:
                        state.project.slides.map(
                            (slide) =>
                                slide.id ===
                                activeSlideId
                                    ? {
                                        ...slide,

                                        elements:
                                            slide.elements.filter(
                                                (item) =>
                                                    item.id !==
                                                    elementId,
                                            ),
                                    }
                                    : slide,
                        ),
                },

                /*
                 * Если удалили выбранный элемент —
                 * снимаем выделение.
                 */
                selectedElementId:
                    selectedElementId ===
                    elementId
                        ? null
                        : selectedElementId,
            }));
        },

        /*
         * ==================================================
         * DELETE SELECTED ELEMENT
         * ==================================================
         */

        deleteSelectedElement: () => {
            const {
                selectedElementId,
            } = get();

            if (!selectedElementId) {
                return;
            }

            get().deleteElement(
                selectedElementId,
            );
        },
        updateText: (
            elementId,
            changes,
        ) => {
            const element =
                get().getElement(
                    elementId,
                );

            if (
                !element ||
                element.type !== 'text'
            ) {
                return;
            }

            get().updateElement(
                elementId,
                changes,
            );
        },

        /*
         * ==================================================
         * IMAGE
         * ==================================================
         */

        updateImage: (
            elementId,
            changes,
        ) => {
            const element =
                get().getElement(
                    elementId,
                );

            if (
                !element ||
                element.type !== 'image'
            ) {
                return;
            }

            get().updateElement(
                elementId,
                changes,
            );
        },

        setImageFit: (
            elementId,
            fit,
        ) => {
            if (
                fit !== 'fit' &&
                fit !== 'fill'
            ) {
                return;
            }

            const element =
                get().getElement(
                    elementId,
                );

            if (
                !element ||
                element.type !== 'image'
            ) {
                return;
            }

            /*
             * При переключении в FIT
             * crop больше не используется.
             *
             * При возврате в FILL сохраняем
             * существующий crop, если он был.
             */

            get().updateImage(
                elementId,
                {
                    fit,
                },
            );
        },

        updateImageCrop: (
            elementId,
            changes,
        ) => {
            const element =
                get().getElement(
                    elementId,
                );

            if (
                !element ||
                element.type !== 'image'
            ) {
                return;
            }

            const currentCrop = {
                ...createDefaultCrop(),

                ...(element.crop || {}),
            };

            const nextCrop = {
                ...currentCrop,

                ...clone(
                    changes || {},
                ),
            };

            const x =
                Number(
                    nextCrop.x,
                );

            const y =
                Number(
                    nextCrop.y,
                );

            const scale =
                Number(
                    nextCrop.scale,
                );

            nextCrop.x =
                Number.isFinite(x)
                    ? Math.round(x)
                    : 0;

            nextCrop.y =
                Number.isFinite(y)
                    ? Math.round(y)
                    : 0;

            nextCrop.scale =
                Number.isFinite(scale)
                    ? Math.max(
                        0.1,
                        Math.min(
                            5,
                            scale,
                        ),
                    )
                    : 1;

            get().updateImage(
                elementId,
                {
                    crop: nextCrop,
                },
            );
        },

        resetImageCrop: (
            elementId,
        ) => {
            const element =
                get().getElement(
                    elementId,
                );

            if (
                !element ||
                element.type !== 'image'
            ) {
                return;
            }

            get().updateImage(
                elementId,
                {
                    crop:
                        createDefaultCrop(),
                },
            );
        },

        updateImageFilters: (
            elementId,
            changes,
        ) => {
            const element =
                get().getElement(
                    elementId,
                );

            if (
                !element ||
                element.type !== 'image'
            ) {
                return;
            }

            const filters = {
                ...createDefaultFilters(),

                ...(element.filters || {}),

                ...clone(
                    changes || {},
                ),
            };

            const brightness =
                Number(
                    filters.brightness,
                );

            const contrast =
                Number(
                    filters.contrast,
                );

            const saturation =
                Number(
                    filters.saturation,
                );

            const blur =
                Number(
                    filters.blur,
                );

            filters.brightness =
                Number.isFinite(
                    brightness,
                )
                    ? Math.max(
                        -1,
                        Math.min(
                            1,
                            brightness,
                        ),
                    )
                    : 0;

            filters.contrast =
                Number.isFinite(
                    contrast,
                )
                    ? Math.max(
                        -100,
                        Math.min(
                            100,
                            contrast,
                        ),
                    )
                    : 0;

            filters.saturation =
                Number.isFinite(
                    saturation,
                )
                    ? Math.max(
                        -1,
                        Math.min(
                            1,
                            saturation,
                        ),
                    )
                    : 0;

            filters.blur =
                Number.isFinite(
                    blur,
                )
                    ? Math.max(
                        0,
                        Math.min(
                            40,
                            blur,
                        ),
                    )
                    : 0;

            get().updateImage(
                elementId,
                {
                    filters,
                },
            );
        },

        resetImageFilters: (
            elementId,
        ) => {
            get().updateImage(
                elementId,
                {
                    filters:
                        createDefaultFilters(),
                },
            );
        },

        /*
         * ==================================================
         * VISIBILITY
         * ==================================================
         */

        toggleElementVisibility: (
            elementId,
        ) => {
            const element =
                get().getElement(
                    elementId,
                );

            if (!element) {
                return;
            }

            get().updateElement(
                elementId,
                {
                    visible:
                        !(element.visible ??
                            true),
                },
            );
        },

        /*
         * ==================================================
         * LOCK
         * ==================================================
         */

        toggleElementLock: (
            elementId,
        ) => {
            const element =
                get().getElement(
                    elementId,
                );

            if (!element) {
                return;
            }

            const locked =
                !(element.locked ??
                    false);

            get().updateElement(
                elementId,
                {
                    locked,
                },
            );

            /*
             * Locked элемент остаётся выбранным.
             * Поэтому selection здесь не сбрасываем.
             */
        },

        /*
         * ==================================================
         * REORDER BY IDS
         * ==================================================
         */

        reorderElementsById: (
            fromElementId,
            toElementId,
        ) => {
            const slide =
                get().getActiveSlide();

            if (
                !slide ||
                !fromElementId ||
                !toElementId
            ) {
                return;
            }

            const fromIndex =
                slide.elements.findIndex(
                    (element) =>
                        element.id ===
                        fromElementId,
                );

            const toIndex =
                slide.elements.findIndex(
                    (element) =>
                        element.id ===
                        toElementId,
                );

            if (
                fromIndex === -1 ||
                toIndex === -1 ||
                fromIndex === toIndex
            ) {
                return;
            }

            get().reorderElements(
                fromIndex,
                toIndex,
            );
        },

        /*
         * ==================================================
         * REORDER
         * ==================================================
         */

        reorderElements: (
            fromIndex,
            toIndex,
        ) => {
            const {
                project,
                activeSlideId,
            } = get();

            const slides =
                project.slides.map(
                    (slide) => {
                        if (
                            slide.id !==
                            activeSlideId
                        ) {
                            return slide;
                        }

                        const elements = [
                            ...slide.elements,
                        ];

                        if (
                            fromIndex < 0 ||
                            fromIndex >=
                            elements.length ||
                            toIndex < 0 ||
                            toIndex >=
                            elements.length
                        ) {
                            return slide;
                        }

                        const nextElements = [...elements];
                        const [element] = nextElements.splice(fromIndex, 1);
                        nextElements.splice(toIndex, 0, element);

                        return {
                            ...slide,
                            elements: nextElements,
                        };
                    },
                );

            set({
                project: {
                    ...project,
                    slides,
                },
            });
        },

        /*
         * ==================================================
         * MOVE LAYER FORWARD
         * ==================================================
         */

        moveElementForward: (
            elementId,
        ) => {
            const {
                project,
                activeSlideId,
            } = get();

            const slides =
                project.slides.map(
                    (slide) => {
                        if (
                            slide.id !==
                            activeSlideId
                        ) {
                            return slide;
                        }

                        const elements = [
                            ...slide.elements,
                        ];

                        const index =
                            elements.findIndex(
                                (element) =>
                                    element.id ===
                                    elementId,
                            );

                        if (
                            index === -1 ||
                            index >=
                            elements.length - 1
                        ) {
                            return slide;
                        }

                        [
                            elements[index],
                            elements[index + 1],
                        ] = [
                            elements[index + 1],
                            elements[index],
                        ];

                        return {
                            ...slide,
                            elements,
                        };
                    },
                );

            set({
                project: {
                    ...project,
                    slides,
                },
            });
        },

        /*
         * ==================================================
         * MOVE LAYER BACKWARD
         * ==================================================
         */

        moveElementBackward: (
            elementId,
        ) => {
            const {
                project,
                activeSlideId,
            } = get();

            const slides =
                project.slides.map(
                    (slide) => {
                        if (
                            slide.id !==
                            activeSlideId
                        ) {
                            return slide;
                        }

                        const elements = [
                            ...slide.elements,
                        ];

                        const index =
                            elements.findIndex(
                                (element) =>
                                    element.id ===
                                    elementId,
                            );

                        if (index <= 0) {
                            return slide;
                        }

                        [
                            elements[index],
                            elements[index - 1],
                        ] = [
                            elements[index - 1],
                            elements[index],
                        ];

                        return {
                            ...slide,
                            elements,
                        };
                    },
                );

            set({
                project: {
                    ...project,
                    slides,
                },
            });
        },

        /*
         * ==================================================
         * BRING TO FRONT
         * ==================================================
         */

        bringElementToFront: (
            elementId,
        ) => {
            const {
                project,
                activeSlideId,
            } = get();

            const slides =
                project.slides.map(
                    (slide) => {
                        if (
                            slide.id !==
                            activeSlideId
                        ) {
                            return slide;
                        }

                        const elements = [
                            ...slide.elements,
                        ];

                        const index =
                            elements.findIndex(
                                (element) =>
                                    element.id ===
                                    elementId,
                            );

                        if (index === -1) {
                            return slide;
                        }

                        const nextElements = [...elements];
                        const [element] = nextElements.splice(index, 1);
                        nextElements.push(element);

                        return {
                            ...slide,
                            elements: nextElements,
                        };
                    },
                );

            set({
                project: {
                    ...project,
                    slides,
                },
            });
        },

        /*
         * ==================================================
         * SEND TO BACK
         * ==================================================
         */

        sendElementToBack: (
            elementId,
        ) => {
            const {
                project,
                activeSlideId,
            } = get();

            const slides =
                project.slides.map(
                    (slide) => {
                        if (
                            slide.id !==
                            activeSlideId
                        ) {
                            return slide;
                        }

                        const elements = [
                            ...slide.elements,
                        ];

                        const index =
                            elements.findIndex(
                                (element) =>
                                    element.id ===
                                    elementId,
                            );

                        if (index === -1) {
                            return slide;
                        }

                        const nextElements = [...elements];
                        const [element] = nextElements.splice(index, 1);
                        nextElements.unshift(element);

                        return {
                            ...slide,
                            elements: nextElements,
                        };
                    },
                );

            set({
                project: {
                    ...project,
                    slides,
                },
            });
        },

        /*
         * ==================================================
         * SERIALIZATION
         * ==================================================
         */

        getProjectData: () => {
            const {
                project,
            } = get();

            return clone(project);
        },

        /*
         * ==================================================
         * RESET
         * ==================================================
         */

        resetEditor: () => {
            const project =
                clone(DEFAULT_PROJECT);

            set({
                project,

                activeSlideId:
                project.slides[0].id,

                selectedElementId: null,
            });
        },
    }),
);

useEditorStore.subscribe((state, previousState) => {
    if (historyActionInProgress) {
        return;
    }

    if (state.project === previousState.project) {
        return;
    }

    undoStack.push(
        createHistorySnapshot(previousState),
    );

    if (undoStack.length > MAX_HISTORY) {
        undoStack.shift();
    }

    redoStack.length = 0;
});

export default useEditorStore;