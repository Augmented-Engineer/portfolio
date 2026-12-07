import useEditorStore from '../store/editorStore';

export default function useEditor() {
    const state = useEditorStore();

    const activeSlide =
        state.project?.slides?.find(
            (slide) =>
                slide.id ===
                state.activeSlideId,
        ) || null;

    const selectedElement =
        activeSlide?.elements?.find(
            (element) =>
                element.id ===
                state.selectedElementId,
        ) || null;

    /*
     * Assets хранятся внутри project.assets.
     *
     * AssetPanel использует:
     *
     * const {
     *     assets,
     *     addAssets,
     * } = useEditor();
     *
     * Поэтому явно отдаём assets наружу.
     */
    const assets =
        Array.isArray(
            state.project?.assets,
        )
            ? state.project.assets
            : [];

    return {
        ...state,

        activeSlide,

        selectedElement,

        assets,
    };
}