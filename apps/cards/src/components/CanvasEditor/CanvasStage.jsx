import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    Layer,
    Rect,
    Stage,
    Transformer,
} from 'react-konva';

import useEditor from '../../hooks/useEditor';
import CanvasObject from './CanvasObject';


const DEFAULT_CANVAS_WIDTH = 1080;
const DEFAULT_CANVAS_HEIGHT = 1350;


/* =========================================================
   CANVAS SCALE
   ========================================================= */

const MIN_SCALE = 0.25;
const MAX_SCALE = 1;


/* =========================================================
   USER ZOOM
   ========================================================= */

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2;

const ZOOM_STEP = 0.1;


/* =========================================================
   HELPERS
   ========================================================= */

function getCanvasScale(
    containerWidth,
    containerHeight,
    canvasWidth,
    canvasHeight,
) {
    if (
        !containerWidth ||
        !containerHeight ||
        !canvasWidth ||
        !canvasHeight
    ) {
        return 1;
    }

    const horizontalScale =
        (containerWidth - 80) /
        canvasWidth;

    const verticalScale =
        (containerHeight - 80) /
        canvasHeight;

    return Math.min(
        MAX_SCALE,
        Math.max(
            MIN_SCALE,
            Math.min(
                horizontalScale,
                verticalScale,
            ),
        ),
    );
}


function clamp(
    value,
    min,
    max,
) {
    return Math.min(
        max,
        Math.max(
            min,
            value,
        ),
    );
}


function cloneElement(
    element,
) {
    if (!element) {
        return null;
    }

    try {
        return JSON.parse(
            JSON.stringify(element),
        );
    } catch {
        return {
            ...element,
        };
    }
}


/* =========================================================
   COMPONENT
   ========================================================= */


// --- ПАТЧ: Математика для зума ---
const getDistance = (p1, p2) => Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
const getCenter = (p1, p2) => ({
  x: (p1.x + p2.x) / 2,
  y: (p1.y + p2.y) / 2,
});
// ---------------------------------

export default function CanvasStage() {

  // --- ПАТЧ: Состояния и хендлеры для тач-событий ---
  const lastCenter = useRef(null);
  const lastDist = useRef(0);

  const handleTouchStart = (e) => {
    const touch1 = e.evt.touches && e.evt.touches[0];
    const touch2 = e.evt.touches && e.evt.touches[1];
    if (touch1 && touch2) {
      e.evt.preventDefault();
      lastDist.current = getDistance(
        { x: touch1.clientX, y: touch1.clientY },
        { x: touch2.clientX, y: touch2.clientY }
      );
      lastCenter.current = getCenter(
        { x: touch1.clientX, y: touch1.clientY },
        { x: touch2.clientX, y: touch2.clientY }
      );
    }
  };

  const handleTouchMove = (e) => {
    const touch1 = e.evt.touches && e.evt.touches[0];
    const touch2 = e.evt.touches && e.evt.touches[1];
    if (touch1 && touch2) {
      e.evt.preventDefault();
      const stage = e.target.getStage();
      
      const newCenter = getCenter(
        { x: touch1.clientX, y: touch1.clientY },
        { x: touch2.clientX, y: touch2.clientY }
      );
      const newDist = getDistance(
        { x: touch1.clientX, y: touch1.clientY },
        { x: touch2.clientX, y: touch2.clientY }
      );
      
      if (!lastCenter.current) return;
      
      const pointTo = {
        x: (newCenter.x - stage.x()) / stage.scaleX(),
        y: (newCenter.y - stage.y()) / stage.scaleX(),
      };
      
      let scale = stage.scaleX() * (newDist / lastDist.current);
      scale = Math.max(0.1, Math.min(scale, 5)); // Лимиты зума
      stage.scale({ x: scale, y: scale });
      
      const dx = newCenter.x - lastCenter.current.x;
      const dy = newCenter.y - lastCenter.current.y;
      
      const newPos = {
        x: newCenter.x - pointTo.x * scale + dx,
        y: newCenter.y - pointTo.y * scale + dy,
      };
      
      stage.position(newPos);
      stage.batchDraw();
      
      lastDist.current = newDist;
      lastCenter.current = newCenter;
    }
  };

  const handleTouchEnd = () => {
    lastCenter.current = null;
    lastDist.current = 0;
  };
  // --------------------------------------------------

    const containerRef =
        useRef(null);

    const stageRef =
        useRef(null);

    const layerRef =
        useRef(null);

    const transformerRef =
        useRef(null);

    const clipboardRef =
        useRef(null);


    /* =========================================================
       PAN
       ========================================================= */

    const panRef =
        useRef({
            active: false,

            startX: 0,
            startY: 0,

            startPanX: 0,
            startPanY: 0,
        });


    const panValueRef =
        useRef({
            x: 0,
            y: 0,
        });


    /* =========================================================
       EDITOR
       ========================================================= */

    const {
        project,
        activeSlide,

        selectedElementId,
        setSelectedElement,

        updateElementPosition,
        deleteSelectedElement,
        duplicateElement,
        addElement,
    } = useEditor();


    /* =========================================================
       CONTAINER SIZE
       ========================================================= */

    const [
        containerSize,
        setContainerSize,
    ] = useState({
        width: 0,
        height: 0,
    });


    /* =========================================================
       USER ZOOM
       ========================================================= */

    const [
        zoom,
        setZoom,
    ] = useState(1);


    /* =========================================================
       PAN
       ========================================================= */

    const [
        pan,
        setPanState,
    ] = useState({
        x: 0,
        y: 0,
    });


    const setPan = (
        nextPan,
    ) => {
        panValueRef.current =
            nextPan;

        setPanState(
            nextPan,
        );
    };


    /* =========================================================
       CANVAS SIZE
       ========================================================= */

    const canvasWidth =
        project?.width ||
        DEFAULT_CANVAS_WIDTH;

    const canvasHeight =
        project?.height ||
        DEFAULT_CANVAS_HEIGHT;


    /* =========================================================
       ELEMENTS
       ========================================================= */

    const elements =
        activeSlide?.elements || [];


    /* =========================================================
       CONTAINER SIZE OBSERVER
       ========================================================= */

    useEffect(() => {
        const container =
            containerRef.current;

        if (!container) {
            return undefined;
        }

        const updateSize = () => {
            const rect =
                container.getBoundingClientRect();

            setContainerSize({
                width:
                rect.width,

                height:
                rect.height,
            });
        };

        updateSize();

        const observer =
            new ResizeObserver(
                updateSize,
            );

        observer.observe(
            container,
        );

        return () => {
            observer.disconnect();
        };
    }, []);


    /* =========================================================
       BASE SCALE
       ========================================================= */

    const baseScale =
        useMemo(
            () =>
                getCanvasScale(
                    containerSize.width,
                    containerSize.height,
                    canvasWidth,
                    canvasHeight,
                ),
            [
                containerSize.width,
                containerSize.height,
                canvasWidth,
                canvasHeight,
            ],
        );


    /* =========================================================
       FINAL SCALE
       ========================================================= */

    const scale =
        baseScale * zoom;


    /* =========================================================
       INITIAL / BASE CENTER

       ВАЖНО:

       Центрирование рассчитывается ТОЛЬКО относительно
       baseScale.

       zoom больше НЕ участвует в centeredX / centeredY.

       Это устраняет постоянное смещение canvas
       вверх/вправо во время zoom.
       ========================================================= */

    const baseVisualWidth =
        canvasWidth * baseScale;

    const baseVisualHeight =
        canvasHeight * baseScale;


    const centeredX =
        Math.max(
            0,
            (
                containerSize.width -
                baseVisualWidth
            ) / 2,
        );


    const centeredY =
        Math.max(
            0,
            (
                containerSize.height -
                baseVisualHeight
            ) / 2,
        );


    /* =========================================================
       FINAL STAGE POSITION
       ========================================================= */

    const stageX =
        centeredX + pan.x;

    const stageY =
        centeredY + pan.y;


    /* =========================================================
       SELECTED ELEMENT
       ========================================================= */

    const selectedElement =
        useMemo(() => {
            if (!selectedElementId) {
                return null;
            }

            return (
                elements.find(
                    (element) =>
                        element.id ===
                        selectedElementId,
                ) || null
            );
        }, [
            elements,
            selectedElementId,
        ]);


    /* =========================================================
       BLOCK BROWSER CTRL/CMD + WHEEL ZOOM
       ========================================================= */

    useEffect(() => {
        const preventBrowserZoom = (
            event,
        ) => {
            if (
                event.ctrlKey ||
                event.metaKey
            ) {
                event.preventDefault();
            }
        };

        window.addEventListener(
            'wheel',
            preventBrowserZoom,
            {
                passive: false,
                capture: true,
            },
        );

        return () => {
            window.removeEventListener(
                'wheel',
                preventBrowserZoom,
                {
                    capture: true,
                },
            );
        };
    }, []);


    /* =========================================================
       GET ZOOM ANCHOR

       Figma-style zoom использует только курсор.

       Выбранный объект не влияет на точку zoom.
       ========================================================= */

    const getZoomAnchor = useCallback(
        (
            event,
        ) => {
            const container =
                containerRef.current;

            if (!container) {
                return null;
            }

            const rect =
                container.getBoundingClientRect();

            return {
                x:
                    event.clientX -
                    rect.left,

                y:
                    event.clientY -
                    rect.top,
            };
        },
        [],
    );


    /* =========================================================
       TRANSFORMER
       ========================================================= */

    useEffect(() => {
        const transformer =
            transformerRef.current;

        const stage =
            stageRef.current;

        if (
            !transformer ||
            !stage
        ) {
            return;
        }


        /* -----------------------------------------------------
           NO SELECTION
           ----------------------------------------------------- */

        if (!selectedElementId) {
            transformer.nodes([]);

            transformer
                .getLayer()
                ?.batchDraw();

            return;
        }


        /* -----------------------------------------------------
           FIND SELECTED NODE
           ----------------------------------------------------- */

        const node =
            stage.findOne(
                `#${selectedElementId}`,
            );


        if (!node) {
            transformer.nodes([]);

            transformer
                .getLayer()
                ?.batchDraw();

            return;
        }


        /* -----------------------------------------------------
           LOCKED / HIDDEN
           ----------------------------------------------------- */

        if (
            selectedElement?.locked ||
            selectedElement?.visible ===
            false
        ) {
            transformer.nodes([]);

            transformer
                .getLayer()
                ?.batchDraw();

            return;
        }


        /* -----------------------------------------------------
           ATTACH
           ----------------------------------------------------- */

        /*
         * После предыдущего resize Transformer мог оставить временный
         * scale на Konva-node. Для обычных элементов размер хранится
         * непосредственно в width/height/radius, поэтому перед новым
         * transform их scale должен быть чистым.
         *
         * У icon scale является частью модели и его сбрасывать нельзя.
         */
        if (selectedElement?.type !== 'icon') {
            node.scaleX(1);
            node.scaleY(1);
        }

        transformer.nodes([
            node,
        ]);

        transformer
            .getLayer()
            ?.batchDraw();
    }, [
        selectedElementId,
        selectedElement,
        elements,
    ]);


    /* =========================================================
       SELECTION VALIDATION
       ========================================================= */

    useEffect(() => {
        if (
            selectedElementId &&
            !selectedElement
        ) {
            setSelectedElement(
                null,
            );
        }
    }, [
        selectedElementId,
        selectedElement,
        setSelectedElement,
    ]);


    /* =========================================================
       INPUT CHECK
       ========================================================= */

    const isEditingField = (
        target,
    ) => {
        if (!target) {
            return false;
        }


        if (
            target instanceof
            HTMLInputElement
        ) {
            return true;
        }


        if (
            target instanceof
            HTMLTextAreaElement
        ) {
            return true;
        }


        if (
            target instanceof
            HTMLSelectElement
        ) {
            return true;
        }


        if (
            target.isContentEditable
        ) {
            return true;
        }


        if (
            target.closest?.(
                'input, textarea, select, [contenteditable="true"]',
            )
        ) {
            return true;
        }


        return false;
    };


    /* =========================================================
       KEYBOARD SHORTCUTS
       ========================================================= */

    useEffect(() => {
        const handleKeyDown = (
            event,
        ) => {
            const target =
                event.target;


            if (
                isEditingField(
                    target,
                )
            ) {
                return;
            }


            /* -----------------------------------------------------
               ESC
               ----------------------------------------------------- */

            if (
                event.key ===
                'Escape'
            ) {
                event.preventDefault();

                setSelectedElement(
                    null,
                );

                return;
            }


            /* -----------------------------------------------------
               DELETE / BACKSPACE
               ----------------------------------------------------- */

            if (
                (
                    event.key ===
                    'Delete' ||
                    event.key ===
                    'Backspace'
                ) &&
                selectedElementId
            ) {
                event.preventDefault();

                deleteSelectedElement();

                return;
            }


            if (
                !selectedElementId ||
                !selectedElement
            ) {
                return;
            }


            if (
                selectedElement.locked ||
                selectedElement.visible ===
                false
            ) {
                return;
            }


            /* -----------------------------------------------------
               CTRL / CMD + D
               ----------------------------------------------------- */

            if (
                (
                    event.ctrlKey ||
                    event.metaKey
                ) &&
                event.key.toLowerCase() ===
                'd'
            ) {
                event.preventDefault();

                duplicateElement(
                    selectedElementId,
                );

                return;
            }


            /* -----------------------------------------------------
               CTRL / CMD + C
               ----------------------------------------------------- */

            if (
                (
                    event.ctrlKey ||
                    event.metaKey
                ) &&
                event.key.toLowerCase() ===
                'c'
            ) {
                event.preventDefault();

                clipboardRef.current =
                    cloneElement(
                        selectedElement,
                    );

                return;
            }


            /* -----------------------------------------------------
               CTRL / CMD + X
               ----------------------------------------------------- */

            if (
                (
                    event.ctrlKey ||
                    event.metaKey
                ) &&
                event.key.toLowerCase() ===
                'x'
            ) {
                event.preventDefault();

                clipboardRef.current =
                    cloneElement(
                        selectedElement,
                    );

                deleteSelectedElement();

                return;
            }


            /* -----------------------------------------------------
               CTRL / CMD + V
               ----------------------------------------------------- */

            if (
                (
                    event.ctrlKey ||
                    event.metaKey
                ) &&
                event.key.toLowerCase() ===
                'v'
            ) {
                event.preventDefault();

                const copiedElement =
                    clipboardRef.current;

                if (!copiedElement) {
                    return;
                }


                const pastedElement =
                    cloneElement(
                        copiedElement,
                    );

                if (!pastedElement) {
                    return;
                }


                delete pastedElement.id;


                pastedElement.x =
                    Number(
                        pastedElement.x,
                    ) + 20;


                pastedElement.y =
                    Number(
                        pastedElement.y,
                    ) + 20;


                addElement(
                    pastedElement,
                );

                return;
            }


            /* -----------------------------------------------------
               ARROW MOVEMENT
               ----------------------------------------------------- */

            const movementKeys = [
                'ArrowLeft',
                'ArrowRight',
                'ArrowUp',
                'ArrowDown',
            ];


            if (
                movementKeys.includes(
                    event.key,
                )
            ) {
                event.preventDefault();


                const step =
                    event.shiftKey
                        ? 10
                        : 1;


                let deltaX = 0;
                let deltaY = 0;


                if (
                    event.key ===
                    'ArrowLeft'
                ) {
                    deltaX = -step;
                }


                if (
                    event.key ===
                    'ArrowRight'
                ) {
                    deltaX = step;
                }


                if (
                    event.key ===
                    'ArrowUp'
                ) {
                    deltaY = -step;
                }


                if (
                    event.key ===
                    'ArrowDown'
                ) {
                    deltaY = step;
                }


                const currentX =
                    Number(
                        selectedElement.x,
                    );


                const currentY =
                    Number(
                        selectedElement.y,
                    );


                const safeX =
                    Number.isFinite(
                        currentX,
                    )
                        ? currentX
                        : 0;


                const safeY =
                    Number.isFinite(
                        currentY,
                    )
                        ? currentY
                        : 0;


                updateElementPosition(
                    selectedElementId,
                    {
                        x:
                            safeX +
                            deltaX,

                        y:
                            safeY +
                            deltaY,
                    },
                );
            }
        };


        window.addEventListener(
            'keydown',
            handleKeyDown,
        );


        return () => {
            window.removeEventListener(
                'keydown',
                handleKeyDown,
            );
        };
    }, [
        selectedElementId,
        selectedElement,

        setSelectedElement,

        deleteSelectedElement,
        duplicateElement,
        addElement,

        updateElementPosition,
    ]);


    /* =========================================================
       CTRL / CMD + WHEEL ZOOM

       Figma-style viewport transform.

       Формула:

       screen = baseCenter + pan + canvas * scale

       При zoom фиксируем canvas point под курсором:

       cursor =
           baseCenter +
           nextPan +
           canvasPoint * newScale

       Отсюда:

       nextPan =
           cursor -
           baseCenter -
           canvasPoint * newScale

       При этом baseCenter НЕ меняется.
       ========================================================= */

    const handleWheel = useCallback(
        (
            event,
        ) => {
            if (
                !event.ctrlKey &&
                !event.metaKey
            ) {
                return;
            }


            event.preventDefault();


            const anchor =
                getZoomAnchor(
                    event,
                );


            if (!anchor) {
                return;
            }


            /* -----------------------------------------------------
               ZOOM DIRECTION
               ----------------------------------------------------- */

            const direction =
                event.deltaY < 0
                    ? 1
                    : -1;


            const nextZoom =
                Number(
                    clamp(
                        zoom +
                        direction *
                        ZOOM_STEP,

                        MIN_ZOOM,
                        MAX_ZOOM,
                    ).toFixed(2),
                );


            if (
                nextZoom === zoom
            ) {
                return;
            }


            /* -----------------------------------------------------
               OLD / NEW SCALE
               ----------------------------------------------------- */

            const oldScale =
                baseScale * zoom;

            const newScale =
                baseScale * nextZoom;


            /* -----------------------------------------------------
               FIND CANVAS POINT UNDER CURSOR

               ВАЖНО:

               centeredX / centeredY здесь являются
               фиксированной базовой центровкой.

               Они НЕ пересчитываются с zoom.
               ----------------------------------------------------- */

            const canvasAnchorX =
                (
                    anchor.x -
                    centeredX -
                    pan.x
                ) /
                oldScale;


            const canvasAnchorY =
                (
                    anchor.y -
                    centeredY -
                    pan.y
                ) /
                oldScale;


            /* -----------------------------------------------------
               KEEP CANVAS POINT UNDER CURSOR
               ----------------------------------------------------- */

            const nextPan = {
                x:
                    anchor.x -
                    centeredX -
                    canvasAnchorX *
                    newScale,

                y:
                    anchor.y -
                    centeredY -
                    canvasAnchorY *
                    newScale,
            };


            /* -----------------------------------------------------
               APPLY PAN
               ----------------------------------------------------- */

            panValueRef.current =
                nextPan;

            setPanState(
                nextPan,
            );


            /* -----------------------------------------------------
               APPLY ZOOM
               ----------------------------------------------------- */

            setZoom(
                nextZoom,
            );
        },
        [
            zoom,
            baseScale,
            centeredX,
            centeredY,
            pan.x,
            pan.y,
            getZoomAnchor,
        ],
    );


    /* =========================================================
       WHEEL LISTENER
       ========================================================= */

    useEffect(() => {
        const container =
            containerRef.current;

        if (!container) {
            return undefined;
        }

        container.addEventListener(
            'wheel',
            handleWheel,
            {
                passive: false,
            },
        );

        return () => {
            container.removeEventListener(
                'wheel',
                handleWheel,
                {
                    passive: false,
                },
            );
        };
    }, [
        handleWheel,
    ]);


    /* =========================================================
       STAGE MOUSE / TOUCH DOWN

       ВАЖНО:

       Здесь больше НЕТ ручного hit-test.

       Konva сам определяет event.target.

       CanvasObject получает события первым и
       может остановить propagation.

       До Stage доходит только:
         - пустой Stage;
         - canvas-background.

       Поэтому Stage здесь только снимает selection.
       ========================================================= */

    const handleStageMouseDown = (
        event,
    ) => {
        const nativeEvent =
            event.evt;


        /* -----------------------------------------------------
           Middle mouse.

           Middle button полностью обрабатывается
           native capture listener.
           ----------------------------------------------------- */

        if (
            nativeEvent?.button === 1
        ) {
            return;
        }


        const stage =
            event.target.getStage();


        if (!stage) {
            return;
        }


        /* -----------------------------------------------------
           EMPTY STAGE
           ----------------------------------------------------- */

        if (
            event.target ===
            stage
        ) {
            setSelectedElement(
                null,
            );

            return;
        }


        /* -----------------------------------------------------
           CANVAS BACKGROUND
           ----------------------------------------------------- */

        if (
            typeof event.target.name ===
            'function' &&
            event.target.name() ===
            'canvas-background'
        ) {
            setSelectedElement(
                null,
            );
        }
    };


    /* =========================================================
       MIDDLE BUTTON CAPTURE

       Это гарантирует, что middle mouse:
       - не выбирает объект;
       - не запускает drag CanvasObject;
       - используется только для pan Canvas.
       ========================================================= */

    useEffect(() => {
        const container =
            containerRef.current;


        if (!container) {
            return undefined;
        }


        const handleMiddleMouseDown = (
            event,
        ) => {
            if (
                event.button !== 1
            ) {
                return;
            }


            event.preventDefault();
            event.stopPropagation();


            panRef.current = {
                active: true,

                startX:
                event.clientX,

                startY:
                event.clientY,

                startPanX:
                panValueRef.current.x,

                startPanY:
                panValueRef.current.y,
            };


            document.body.classList.add(
                'is-panning-canvas',
            );
        };


        container.addEventListener(
            'mousedown',
            handleMiddleMouseDown,
            {
                capture: true,
            },
        );


        return () => {
            container.removeEventListener(
                'mousedown',
                handleMiddleMouseDown,
                {
                    capture: true,
                },
            );
        };
    }, []);


    /* =========================================================
       MIDDLE BUTTON MOVE
       ========================================================= */

    useEffect(() => {
        const handleMouseMove = (
            event,
        ) => {
            if (
                !panRef.current.active
            ) {
                return;
            }


            event.preventDefault();


            const deltaX =
                event.clientX -
                panRef.current.startX;


            const deltaY =
                event.clientY -
                panRef.current.startY;


            const nextPan = {
                x:
                    panRef.current.startPanX +
                    deltaX,

                y:
                    panRef.current.startPanY +
                    deltaY,
            };


            panValueRef.current =
                nextPan;


            setPanState(
                nextPan,
            );
        };


        window.addEventListener(
            'mousemove',
            handleMouseMove,
        );


        return () => {
            window.removeEventListener(
                'mousemove',
                handleMouseMove,
            );
        };
    }, []);


    /* =========================================================
       MIDDLE BUTTON RELEASE
       ========================================================= */

    useEffect(() => {
        const stopPanning = () => {
            if (
                !panRef.current.active
            ) {
                return;
            }


            panRef.current = {
                active: false,

                startX: 0,
                startY: 0,

                startPanX: 0,
                startPanY: 0,
            };


            document.body.classList.remove(
                'is-panning-canvas',
            );
        };


        const handleMouseUp = (
            event,
        ) => {
            if (
                event.button === 1
            ) {
                stopPanning();
            }
        };


        const handleBlur = () => {
            stopPanning();
        };


        window.addEventListener(
            'mouseup',
            handleMouseUp,
        );


        window.addEventListener(
            'blur',
            handleBlur,
        );


        return () => {
            window.removeEventListener(
                'mouseup',
                handleMouseUp,
            );


            window.removeEventListener(
                'blur',
                handleBlur,
            );


            document.body.classList.remove(
                'is-panning-canvas',
            );
        };
    }, []);


    /* =========================================================
       CANVAS EXPORT
       =========================================================

       Header отправляет событие:
           cardcraft:export-image

       Экспортируем именно содержимое карточки из Layer,
       а не viewport Stage. Поэтому zoom / pan рабочего поля
       не влияют на итоговое изображение.

       Transformer временно скрывается, чтобы рамка выделения
       никогда не попадала в сохранённый файл.
       ========================================================= */

    useEffect(() => {
        const handleExport = async (event) => {
            const detail = event.detail;

            if (
                !detail ||
                typeof detail.resolve !== 'function' ||
                typeof detail.reject !== 'function'
            ) {
                return;
            }

            const layer = layerRef.current;
            const stage = stageRef.current;
            const transformer = transformerRef.current;

            if (!layer || !stage) {
                detail.reject(
                    new Error(
                        'Canvas layer is not ready.',
                    ),
                );

                return;
            }

            let transformerWasVisible = true;

            const previousStageScale = {
                x: stage.scaleX(),
                y: stage.scaleY(),
            };

            const previousStagePosition = {
                x: stage.x(),
                y: stage.y(),
            };

            try {
                if (transformer) {
                    transformerWasVisible =
                        transformer.visible();

                    transformer.visible(false);
                }

                /*
                 * В редакторе Stage имеет zoom/scale и pan/position.
                 * Если экспортировать Layer напрямую в таком состоянии,
                 * Konva включает родительскую трансформацию в результат.
                 *
                 * Поэтому перед экспортом временно возвращаем Stage
                 * в координатную систему проекта:
                 *
                 *   scale = 1
                 *   position = 0, 0
                 *
                 * Это даёт ровно размер проекта:
                 * canvasWidth × canvasHeight.
                 *
                 * После toDataURL обязательно восстанавливаем
                 * исходный viewport пользователя.
                 */
                stage.scale({
                    x: 1,
                    y: 1,
                });

                stage.position({
                    x: 0,
                    y: 0,
                });

                layer.batchDraw();

                /*
                 * Даём React/Konva один кадр на отрисовку после
                 * скрытия Transformer. Двойной RAF надёжнее
                 * работает в Chromium/Brave при экспорте сразу
                 * после изменения выделения.
                 */
                await new Promise((resolve) => {
                    requestAnimationFrame(() => {
                        requestAnimationFrame(resolve);
                    });
                });

                const format =
                    detail.format === 'jpg'
                        ? 'jpg'
                        : 'png';

                const mimeType =
                    format === 'jpg'
                        ? 'image/jpeg'
                        : 'image/png';

                const dataUrl =
                    layer.toDataURL({
                        x: 0,
                        y: 0,
                        width: canvasWidth,
                        height: canvasHeight,
                        pixelRatio: 1,
                        mimeType,
                        quality:
                            format === 'jpg'
                                ? 0.92
                                : undefined,
                    });

                if (!dataUrl) {
                    throw new Error(
                        'Canvas export returned an empty data URL.',
                    );
                }

                detail.resolve(dataUrl);
            } catch (error) {
                console.error(
                    '[CardCraft] Canvas export failed:',
                    error,
                );

                detail.reject(error);
            } finally {
                /*
                 * Восстанавливаем viewport ровно в то состояние,
                 * в котором пользователь был до экспорта.
                 */
                stage.scale(previousStageScale);
                stage.position(previousStagePosition);

                layer.batchDraw();

                if (transformer) {
                    transformer.visible(
                        transformerWasVisible,
                    );

                    transformer.getLayer()?.batchDraw();
                }
            }
        };

        window.addEventListener(
            'cardcraft:export-image',
            handleExport,
        );

        return () => {
            window.removeEventListener(
                'cardcraft:export-image',
                handleExport,
            );
        };
    }, [
        canvasWidth,
        canvasHeight,
    ]);


    /* =========================================================
       EMPTY STATE
       ========================================================= */

    if (
        !containerSize.width ||
        !containerSize.height
    ) {
        return (
            <div
                ref={containerRef}
                className="canvas-stage"
            />
        );
    }


    /* =========================================================
       RENDER
       ========================================================= */

    return (
        <div
            ref={containerRef}
            className="canvas-stage"
        >
            <Stage 
                ref={stageRef}

                width={
                    containerSize.width
                }

                height={
                    containerSize.height
                }

                x={stageX}
                y={stageY}

                scaleX={scale}
                scaleY={scale}

                onMouseDown={
                    handleStageMouseDown
                }

                onTouchStart={(e) => { 
    handleTouchStart(e); 
    handleStageMouseDown(e); 
  }} 
  onTouchMove={handleTouchMove} 
  onTouchEnd={handleTouchEnd}
            >
                <Layer
                    ref={layerRef}
                >

                    {/* =================================================
                       BACKGROUND
                       ================================================= */}

                    <Rect
                        name="canvas-background"

                        x={0}
                        y={0}

                        width={
                            canvasWidth
                        }

                        height={
                            canvasHeight
                        }

                        fill={
                            project?.background ||
                            '#FFFFFF'
                        }

                        listening
                    />


                    {/* =================================================
                       OBJECTS
                       ================================================= */}

                    {elements.map(
                        (element) => (
                            <CanvasObject
                                key={
                                    element.id
                                }

                                element={
                                    element
                                }
                            />
                        ),
                    )}


                    {/* =================================================
                       TRANSFORMER
                       ================================================= */}

                    <Transformer
                        ref={
                            transformerRef
                        }

                        rotateEnabled

                        /*
                         * Не разрешаем переворачивать объект через
                         * противоположную сторону. Это предотвращает
                         * отрицательные width/height и скачки x/y.
                         */
                        flipEnabled={false}

                        enabledAnchors={[
                            'top-left',
                            'top-center',
                            'top-right',
                            'middle-right',
                            'bottom-right',
                            'bottom-center',
                            'bottom-left',
                            'middle-left',
                        ]}

                        borderStroke="#7357FF"

                        borderStrokeWidth={
                            1.5
                        }

                        anchorStroke="#7357FF"

                        anchorFill="#FFFFFF"

                        anchorSize={8}

                        anchorCornerRadius={3}

                        keepRatio={false}

                        boundBoxFunc={(
                            oldBox,
                            newBox,
                        ) => {
                            if (
                                !Number.isFinite(
                                    newBox.x,
                                ) ||
                                !Number.isFinite(
                                    newBox.y,
                                ) ||
                                !Number.isFinite(
                                    newBox.width,
                                ) ||
                                !Number.isFinite(
                                    newBox.height,
                                )
                            ) {
                                return oldBox;
                            }

                            /*
                             * Transformer работает в координатах
                             * родительского слоя. Не даём ему перейти
                             * через нулевой размер и тем самым сменить
                             * направление объекта.
                             */
                            if (
                                newBox.width < 24 ||
                                newBox.height < 24
                            ) {
                                return oldBox;
                            }

                            return newBox;
                        }}
                    />

                </Layer>
            </Stage>
        </div>
    );
}