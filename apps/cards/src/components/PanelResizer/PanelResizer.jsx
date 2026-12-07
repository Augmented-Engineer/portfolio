import { useEffect, useRef } from 'react';

export default function PanelResizer({
                                         width,
                                         minWidth = 280,
                                         maxWidth = 520,
                                         onResize,
                                     }) {
    const resizingRef = useRef(false);
    const startXRef = useRef(0);
    const startWidthRef = useRef(width);

    useEffect(() => {
        const handleMouseMove = (event) => {
            if (!resizingRef.current) {
                return;
            }

            const deltaX =
                event.clientX - startXRef.current;

            const nextWidth =
                startWidthRef.current + deltaX;

            const clampedWidth = Math.min(
                maxWidth,
                Math.max(minWidth, nextWidth),
            );

            onResize(clampedWidth);
        };

        const handleMouseUp = () => {
            if (!resizingRef.current) {
                return;
            }

            resizingRef.current = false;

            document.body.classList.remove(
                'is-resizing-panels',
            );

            document.body.style.removeProperty(
                'user-select',
            );

            document.body.style.removeProperty(
                'cursor',
            );
        };

        window.addEventListener(
            'mousemove',
            handleMouseMove,
        );

        window.addEventListener(
            'mouseup',
            handleMouseUp,
        );

        return () => {
            window.removeEventListener(
                'mousemove',
                handleMouseMove,
            );

            window.removeEventListener(
                'mouseup',
                handleMouseUp,
            );
        };
    }, [
        maxWidth,
        minWidth,
        onResize,
    ]);

    const handleMouseDown = (event) => {
        event.preventDefault();

        resizingRef.current = true;
        startXRef.current = event.clientX;
        startWidthRef.current = width;

        document.body.classList.add(
            'is-resizing-panels',
        );

        document.body.style.userSelect = 'none';
        document.body.style.cursor = 'col-resize';
    };

    const handleDoubleClick = () => {
        onResize(320);
    };

    return (
        <div
            className="panel-resizer"
            role="separator"
            aria-orientation="vertical"
            aria-label="Изменить ширину панели"
            aria-valuemin={minWidth}
            aria-valuemax={maxWidth}
            aria-valuenow={Math.round(width)}
            tabIndex={0}
            onMouseDown={handleMouseDown}
            onDoubleClick={handleDoubleClick}
        >
            <div className="panel-resizer__handle" />
        </div>
    );
}