import {
    useEffect,
    useMemo,
    useRef,
} from 'react';

import Konva from 'konva';

import {
    Circle,
    Group,
    Image as KonvaImage,
    Path,
    Rect,
    Text,
} from 'react-konva';

import useImage from '../../hooks/useImage';
import useEditor from '../../hooks/useEditor';


function finiteNumber(value, fallback = 0) {
    const number = Number(value);

    return Number.isFinite(number)
        ? number
        : fallback;
}


function positiveNumber(value, fallback = 1) {
    return Math.max(
        0.01,
        finiteNumber(value, fallback),
    );
}


function getImageLayout(image, element) {
    const boxWidth = Math.max(
        24,
        finiteNumber(element.width, 100),
    );

    const boxHeight = Math.max(
        24,
        finiteNumber(element.height, 100),
    );

    if (!image) {
        return {
            width: boxWidth,
            height: boxHeight,
            x: 0,
            y: 0,
            crop: undefined,
        };
    }

    const imageWidth = finiteNumber(
        image.naturalWidth || image.width,
        boxWidth,
    );

    const imageHeight = finiteNumber(
        image.naturalHeight || image.height,
        boxHeight,
    );

    if (
        imageWidth <= 0 ||
        imageHeight <= 0
    ) {
        return {
            width: boxWidth,
            height: boxHeight,
            x: 0,
            y: 0,
            crop: undefined,
        };
    }

    const sourceRatio =
        imageWidth / imageHeight;

    const boxRatio =
        boxWidth / boxHeight;

    const fit =
        element.fit === 'fit'
            ? 'fit'
            : 'fill';


    if (fit === 'fit') {
        let width;
        let height;

        if (sourceRatio > boxRatio) {
            width = boxWidth;
            height = boxWidth / sourceRatio;
        } else {
            height = boxHeight;
            width = boxHeight * sourceRatio;
        }

        return {
            width,
            height,
            x: (boxWidth - width) / 2,
            y: (boxHeight - height) / 2,
            crop: undefined,
        };
    }


    const scale = Math.max(
        boxWidth / imageWidth,
        boxHeight / imageHeight,
    );

    const visibleWidth =
        boxWidth / scale;

    const visibleHeight =
        boxHeight / scale;

    const crop =
        element.crop || {};

    const cropX =
        finiteNumber(crop.x, 0);

    const cropY =
        finiteNumber(crop.y, 0);

    const cropScale = Math.max(
        0.1,
        finiteNumber(crop.scale, 1),
    );

    const scaledVisibleWidth =
        visibleWidth / cropScale;

    const scaledVisibleHeight =
        visibleHeight / cropScale;

    const centeredCropX =
        (
            imageWidth -
            scaledVisibleWidth
        ) / 2;

    const centeredCropY =
        (
            imageHeight -
            scaledVisibleHeight
        ) / 2;

    const finalCropX =
        centeredCropX -
        cropX / scale;

    const finalCropY =
        centeredCropY -
        cropY / scale;

    const maxCropX = Math.max(
        0,
        imageWidth - scaledVisibleWidth,
    );

    const maxCropY = Math.max(
        0,
        imageHeight - scaledVisibleHeight,
    );

    return {
        width: boxWidth,
        height: boxHeight,
        x: 0,
        y: 0,

        crop: {
            x: Math.max(
                0,
                Math.min(
                    maxCropX,
                    finalCropX,
                ),
            ),

            y: Math.max(
                0,
                Math.min(
                    maxCropY,
                    finalCropY,
                ),
            ),

            width: Math.min(
                imageWidth,
                Math.max(
                    1,
                    scaledVisibleWidth,
                ),
            ),

            height: Math.min(
                imageHeight,
                Math.max(
                    1,
                    scaledVisibleHeight,
                ),
            ),
        },
    };
}


function ImageObject({
                         element,
                         commonProps,
                     }) {
    const { image } =
        useImage(element.src);

    const imageRef =
        useRef(null);

    const filters = useMemo(
        () => ({
            brightness: 0,
            contrast: 0,
            saturation: 0,
            blur: 0,
            ...(element.filters || {}),
        }),
        [element.filters],
    );

    const hasFilters =
        Object.values(filters).some(
            (value) =>
                finiteNumber(value, 0) !== 0,
        );

    const layout = useMemo(
        () =>
            getImageLayout(
                image,
                element,
            ),
        [
            image,
            element.width,
            element.height,
            element.fit,
            element.crop,
        ],
    );


    useEffect(() => {
        const node =
            imageRef.current;

        if (
            !node ||
            !image ||
            !hasFilters
        ) {
            return;
        }

        node.clearCache();
        node.cache();
        node.getLayer()?.batchDraw();
    }, [
        image,
        hasFilters,
        filters.brightness,
        filters.contrast,
        filters.saturation,
        filters.blur,
        element.width,
        element.height,
    ]);


    const filterProps = {
        filters: hasFilters
            ? [
                Konva.Filters.Brighten,
                Konva.Filters.Contrast,
                Konva.Filters.HSL,
                Konva.Filters.Blur,
            ]
            : [],

        brightness:
        filters.brightness,

        contrast:
        filters.contrast,

        saturation:
        filters.saturation,

        blurRadius:
        filters.blur,
    };


    if (
        (element.fit || 'fill') ===
        'fit'
    ) {
        return (
            <KonvaImage
                ref={imageRef}
                image={image}
                x={layout.x}
                y={layout.y}
                width={layout.width}
                height={layout.height}
                {...filterProps}
                {...commonProps}
            />
        );
    }


    const width = Math.max(
        24,
        finiteNumber(element.width, 100),
    );

    const height = Math.max(
        24,
        finiteNumber(element.height, 100),
    );


    return (
        <Group
            {...commonProps}
            width={width}
            height={height}
            clipFunc={(context) => {
                context.beginPath();

                context.rect(
                    0,
                    0,
                    width,
                    height,
                );

                context.closePath();
            }}
        >
            {image && (
                <KonvaImage
                    ref={imageRef}
                    image={image}
                    x={0}
                    y={0}
                    crop={layout.crop}
                    cropWidth={
                        layout.crop?.width
                    }
                    cropHeight={
                        layout.crop?.height
                    }
                    width={width}
                    height={height}
                    {...filterProps}
                />
            )}
        </Group>
    );
}


export default function CanvasObject({
                                         element,
                                     }) {
    const {
        setSelectedElement,
        updateElement,
    } = useEditor();


    const transformStateRef = useRef(null);

    const commonProps = {
        id: element.id,

        x: finiteNumber(
            element.x,
            0,
        ),

        y: finiteNumber(
            element.y,
            0,
        ),

        rotation: finiteNumber(
            element.rotation,
            0,
        ),

        draggable:
            element.locked !== true,

        dragDistance: 3,

        opacity:
            element.opacity ?? 1,

        visible:
            element.visible ?? true,

        listening: true,


        onPointerDown: (event) => {
            const nativeEvent =
                event?.evt;

            if (
                nativeEvent?.button === 1
            ) {
                return;
            }

            event.cancelBubble = true;

            setSelectedElement(
                element.id,
            );
        },


        onDragStart: (event) => {
            event.cancelBubble = true;

            if (element.locked) {
                event.target.stopDrag();
            }
        },


        onDragMove: (event) => {
            event.cancelBubble = true;
        },


        onDragEnd: (event) => {
            event.cancelBubble = true;

            if (element.locked) {
                event.target.stopDrag();
                return;
            }

            const node =
                event.target;

            const x = finiteNumber(
                node.x(),
                element.x || 0,
            );

            const y = finiteNumber(
                node.y(),
                element.y || 0,
            );

            updateElement(
                element.id,
                {
                    x: Math.round(x),
                    y: Math.round(y),
                },
            );
        },


        onTransformStart: (event) => {
            event.cancelBubble = true;

            if (element.locked) {
                event.target.stopTransform?.();
                return;
            }

            const node = event.target;

            transformStateRef.current = {
                width: Math.max(
                    24,
                    finiteNumber(
                        element.width,
                        finiteNumber(node.width(), 100),
                    ),
                ),
                height: Math.max(
                    24,
                    finiteNumber(
                        element.height,
                        finiteNumber(node.height(), 100),
                    ),
                ),
                radius: Math.max(
                    8,
                    finiteNumber(element.radius, 100),
                ),
                scaleX: Math.max(
                    0.25,
                    finiteNumber(element.scaleX, 1),
                ),
                scaleY: Math.max(
                    0.25,
                    finiteNumber(element.scaleY, 1),
                ),
            };
        },

        onTransformEnd: (event) => {
            event.cancelBubble = true;

            if (element.locked) {
                return;
            }

            const node = event.target;

            const scaleX = positiveNumber(
                node.scaleX(),
                1,
            );

            const scaleY = positiveNumber(
                node.scaleY(),
                1,
            );

            const nodeX = finiteNumber(
                node.x(),
                element.x || 0,
            );

            const nodeY = finiteNumber(
                node.y(),
                element.y || 0,
            );

            const rotation = finiteNumber(
                node.rotation(),
                element.rotation || 0,
            );

            /*
             * IMPORTANT:
             * Для icon scaleX/scaleY являются частью модели элемента.
             * Сохраняем значения Transformer ДО того, как временно
             * сбросим scale самого Konva-node в 1.
             */
            const transformedScaleX =
                positiveNumber(
                    node.scaleX(),
                    element.scaleX || 1,
                );

            const transformedScaleY =
                positiveNumber(
                    node.scaleY(),
                    element.scaleY || 1,
                );

            const baseline =
                transformStateRef.current || {
                    width: Math.max(
                        24,
                        finiteNumber(element.width, 100),
                    ),
                    height: Math.max(
                        24,
                        finiteNumber(element.height, 100),
                    ),
                    radius: Math.max(
                        8,
                        finiteNumber(element.radius, 100),
                    ),
                    scaleX: Math.max(
                        0.25,
                        finiteNumber(element.scaleX, 1),
                    ),
                    scaleY: Math.max(
                        0.25,
                        finiteNumber(element.scaleY, 1),
                    ),
                };

            const changes = {
                x: Math.round(nodeX),
                y: Math.round(nodeY),
                rotation: Math.round(rotation),
            };

            /*
             * Transformer временно изменяет scale самого Konva-node.
             * После завершения трансформации scale всегда возвращаем
             * в 1, а реальный размер сохраняем в состоянии редактора.
             *
             * Это особенно важно при повторном resize: старый scale
             * больше не участвует в следующем вычислении.
             */
            node.scaleX(1);
            node.scaleY(1);

            if (element.type === 'circle') {
                changes.radius = Math.max(
                    8,
                    Math.round(
                        baseline.radius *
                        Math.max(scaleX, scaleY),
                    ),
                );

                transformStateRef.current = null;

                updateElement(
                    element.id,
                    changes,
                );

                return;
            }

            if (element.type === 'icon') {
                /*
                 * Иконка хранит размер через scaleX / scaleY.
                 * Transformer уже возвращает абсолютный scale
                 * текущего Konva-node. Нельзя умножать его ещё
                 * раз на baseline.scaleX / baseline.scaleY —
                 * иначе при каждом resize масштаб будет расти
                 * повторно (например 17 × 17).
                 */
                changes.scaleX = Math.max(
                    0.25,
                    transformedScaleX,
                );

                changes.scaleY = Math.max(
                    0.25,
                    transformedScaleY,
                );

                transformStateRef.current = null;

                updateElement(
                    element.id,
                    changes,
                );

                return;
            }

            changes.width = Math.max(
                24,
                Math.round(
                    baseline.width * scaleX,
                ),
            );

            changes.height = Math.max(
                24,
                Math.round(
                    baseline.height * scaleY,
                ),
            );

            transformStateRef.current = null;

            updateElement(
                element.id,
                changes,
            );
        }
    };


    switch (element.type) {
        case 'text':
            return (
                <Text
                    {...element}
                    {...commonProps}
                />
            );

        case 'rectangle':
            return (
                <Rect
                    {...element}
                    {...commonProps}
                />
            );

        case 'circle':
            return (
                <Circle
                    {...element}
                    {...commonProps}
                />
            );

        case 'icon':
            return (
                <Path
                    {...element}
                    {...commonProps}
                />
            );

        case 'image':
            return (
                <ImageObject
                    element={element}
                    commonProps={
                        commonProps
                    }
                />
            );

        default:
            return null;
    }
}
