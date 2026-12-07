import './CanvasEditor.scss';

import CanvasStage from './CanvasStage';

export default function CanvasEditor({
                                         tool,
                                         zoom,
                                         onZoomChange,
                                         onFit,
                                     }) {
    return (
        <section
            className="canvas-editor"
            aria-label="Холст карточки товара"
        >
            <CanvasStage
                tool={tool}
                zoom={zoom}
                onZoomChange={
                    onZoomChange
                }
                onFit={onFit}
            />
        </section>
    );
}