import { useEffect, useState } from 'react';

export default function useImage(
    src,
    crossOrigin = 'anonymous',
) {
    const [image, setImage] = useState(null);
    const [loading, setLoading] =
        useState(Boolean(src));
    const [error, setError] =
        useState(null);

    useEffect(() => {
        if (!src) {
            setImage(null);
            setLoading(false);
            setError(null);

            return undefined;
        }

        let cancelled = false;

        const imageElement =
            new Image();

        /*
         * Data URL и blob URL не требуют CORS.
         *
         * Для внешних http(s)-источников сохраняем
         * возможность загрузки с anonymous CORS.
         */
        const isHttpSource =
            /^https?:\/\//i.test(src);

        if (
            isHttpSource &&
            crossOrigin
        ) {
            imageElement.crossOrigin =
                crossOrigin;
        }

        setLoading(true);
        setError(null);
        setImage(null);

        imageElement.onload = () => {
            if (cancelled) {
                return;
            }

            if (
                imageElement.naturalWidth <= 0 ||
                imageElement.naturalHeight <= 0
            ) {
                setImage(null);
                setLoading(false);
                setError(
                    new Error(
                        'Изображение имеет некорректные размеры',
                    ),
                );

                return;
            }

            setImage(imageElement);
            setLoading(false);
        };

        imageElement.onerror = () => {
            if (cancelled) {
                return;
            }

            setImage(null);
            setLoading(false);

            setError(
                new Error(
                    'Не удалось загрузить изображение',
                ),
            );
        };

        imageElement.src = src;

        return () => {
            cancelled = true;
        };
    }, [src, crossOrigin]);

    return {
        image,
        loading,
        error,
    };
}