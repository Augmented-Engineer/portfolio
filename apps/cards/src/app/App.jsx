import {
  useEffect,
  useRef,
  useState,
} from 'react';

import Header from '../components/Header/Header';
import Sidebar from '../components/Sidebar/Sidebar';
import AssetPanel from '../components/AssetPanel/AssetPanel';
import SlidesPanel from '../components/SlidesPanel/SlidesPanel';
import CanvasEditor from '../components/CanvasEditor/CanvasEditor';
import PropertiesPanel from '../components/PropertiesPanel/PropertiesPanel';
import LayersPanel from '../components/LayersPanel/LayersPanel';

import useEditor from '../hooks/useEditor';
import useResponsive from '../hooks/useResponsive';
import {
  loadProject,
  saveProject,
} from '../utils/storage';

import './App.scss';
import './App.media.scss';

const DEFAULT_LEFT_WIDTH = 320;
const MIN_LEFT_WIDTH = 190;
const MAX_LEFT_WIDTH = 520;

const DEFAULT_RIGHT_WIDTH = 320;
const MIN_RIGHT_WIDTH = 220;
const MAX_RIGHT_WIDTH = 520;

const DEFAULT_ASSET_HEIGHT = 340;
const DEFAULT_SLIDES_HEIGHT = 230;

const MIN_ASSET_HEIGHT = 120;
const MIN_SLIDES_HEIGHT = 92;
const MIN_LAYERS_HEIGHT = 80;

const RESIZER_SIZE = 8;

const MOBILE_SHEET_MIN_HEIGHT = 220;
const MOBILE_SHEET_MAX_VH = 0.72;
const MOBILE_SHEET_MAX_PX = 560;

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    mode,
    isDesktop,
    isCompact,
    isTablet,
    isMobile,
  } = useResponsive();

  const [section, setSection] = useState('Фото');

  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem('cardcraft-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  const [isStorageReady, setIsStorageReady] = useState(false);
  const { project, hydrateProject, selectedElementId } = useEditor();

  const [panelSizes, setPanelSizes] = useState({
    leftWidth: DEFAULT_LEFT_WIDTH,
    rightWidth: DEFAULT_RIGHT_WIDTH,
    assetHeight: DEFAULT_ASSET_HEIGHT,
    slidesHeight: DEFAULT_SLIDES_HEIGHT,
    leftSheetHeight: 0,
    rightSheetHeight: 0,
  });

  const [resizing, setResizing] = useState(null);
  const [leftPanelOpen, setLeftPanelOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 899 : true));
  const [rightPanelOpen, setRightPanelOpen] = useState(!isMobile);

  useEffect(() => {
    if (isMobile && leftPanelOpen && rightPanelOpen) {
      setRightPanelOpen(false);
    }
  }, [isMobile, leftPanelOpen, rightPanelOpen]);

  useEffect(() => {
    if (selectedElementId) {
      setRightPanelOpen(true);
      if (isMobile) {
        setLeftPanelOpen(false);
      }
    }
  }, [selectedElementId, isMobile]);

  const resizeRef = useRef(null);
  const lastPanelSizesRef = useRef({
    leftWidth: DEFAULT_LEFT_WIDTH,
    rightWidth: DEFAULT_RIGHT_WIDTH,
  });

  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('cardcraft-theme', theme);
  }, [theme]);

  useEffect(() => {
    const savedProject = loadProject();
    if (savedProject) {
      hydrateProject(savedProject);
    }
    setIsStorageReady(true);
  }, [hydrateProject]);

  useEffect(() => {
    if (isStorageReady) {
      saveProject(project);
    }
  }, [isStorageReady, project]);

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const getMobileSheetMaxHeight = () => {
    return Math.max(
      MOBILE_SHEET_MIN_HEIGHT,
      Math.min(
        window.innerHeight * MOBILE_SHEET_MAX_VH,
        MOBILE_SHEET_MAX_PX,
      ),
    );
  };

  const getMobileSheetStartHeight = (value) => {
    return clamp(
      Number.isFinite(Number(value)) ? Number(value) : getMobileSheetMaxHeight(),
      MOBILE_SHEET_MIN_HEIGHT,
      getMobileSheetMaxHeight(),
    );
  };

  const getResponsivePanelBounds = (type) => {
    const viewportWidth = window.innerWidth || 1024;
    if (type === 'left') {
      return {
        min: Math.min(MIN_LEFT_WIDTH, Math.max(160, viewportWidth - 96)),
        max: Math.min(MAX_LEFT_WIDTH, Math.max(220, viewportWidth - 48)),
      };
    }
    return {
      min: Math.min(MIN_RIGHT_WIDTH, Math.max(180, viewportWidth - 96)),
      max: Math.min(MAX_RIGHT_WIDTH, Math.max(260, viewportWidth - 32)),
    };
  };

  const handleLeftResizeStart = (event) => {
    event.preventDefault();
    event.stopPropagation();

    resizeRef.current = {
      type: isMobile ? 'left-mobile' : 'left',
      startX: event.clientX,
      startY: event.clientY,
      startLeftWidth: panelSizes.leftWidth,
      startRightWidth: panelSizes.rightWidth,
      startAssetHeight: panelSizes.assetHeight,
      startSlidesHeight: panelSizes.slidesHeight,
      startMobileSheetHeight: getMobileSheetStartHeight(panelSizes.leftSheetHeight),
    };

    event.currentTarget.setPointerCapture?.(event.pointerId);
    setResizing(isMobile ? 'left-mobile' : 'left');
    document.body.classList.add(isMobile ? 'is-resizing-vertical' : 'is-resizing-horizontal');
  };

  const handleRightResizeStart = (event) => {
    event.preventDefault();
    resizeRef.current = {
      type: isMobile ? 'right-mobile' : 'right',
      startX: event.clientX,
      startY: event.clientY,
      startLeftWidth: panelSizes.leftWidth,
      startRightWidth: panelSizes.rightWidth,
      startAssetHeight: panelSizes.assetHeight,
      startSlidesHeight: panelSizes.slidesHeight,
      startMobileSheetHeight: getMobileSheetStartHeight(panelSizes.rightSheetHeight),
    };

    event.currentTarget.setPointerCapture?.(event.pointerId);
    setResizing(isMobile ? 'right-mobile' : 'right');
    document.body.classList.add(isMobile ? 'is-resizing-vertical' : 'is-resizing-horizontal');
  };

  const handleRightResizeEnd = (event) => {
    if (!['right', 'right-mobile'].includes(resizeRef.current?.type)) return;
    if (event?.currentTarget?.releasePointerCapture && event.pointerId != null) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {}
    }
    resizeRef.current = null;
    setResizing(null);
    document.body.classList.remove('is-resizing-horizontal', 'is-resizing-vertical');
  };

  const handleAssetResizeStart = (event) => {
    event.preventDefault();
    resizeRef.current = {
      type: 'asset',
      startX: event.clientX,
      startY: event.clientY,
      startLeftWidth: panelSizes.leftWidth,
      startRightWidth: panelSizes.rightWidth,
      startAssetHeight: panelSizes.assetHeight,
      startSlidesHeight: panelSizes.slidesHeight,
      startSheetHeight: panelSizes.leftSheetHeight || window.innerHeight,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setResizing('asset');
    document.body.classList.add('is-resizing-vertical');
  };

  const handleSlidesResizeStart = (event) => {
    event.preventDefault();
    resizeRef.current = {
      type: 'slides',
      startX: event.clientX,
      startY: event.clientY,
      startLeftWidth: panelSizes.leftWidth,
      startRightWidth: panelSizes.rightWidth,
      startAssetHeight: panelSizes.assetHeight,
      startSlidesHeight: panelSizes.slidesHeight,
      startSheetHeight: panelSizes.leftSheetHeight || window.innerHeight,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setResizing('slides');
    document.body.classList.add('is-resizing-vertical');
  };

  useEffect(() => {
    const handlePointerMove = (event) => {
      const resize = resizeRef.current;
      if (!resize) return;

      if (resize.type === 'left') {
        const deltaX = event.clientX - resize.startX;
        const bounds = getResponsivePanelBounds('left');
        const nextWidth = clamp(resize.startLeftWidth + deltaX, bounds.min, bounds.max);
        setPanelSizes((prev) => ({ ...prev, leftWidth: nextWidth }));
        lastPanelSizesRef.current.leftWidth = nextWidth;
        return;
      }

      if (resize.type === 'left-mobile' || resize.type === 'right-mobile') {
        const deltaY = resize.startY - event.clientY;
        const maxHeight = getMobileSheetMaxHeight();
        const startHeight = getMobileSheetStartHeight(resize.startMobileSheetHeight);
        const nextHeight = clamp(startHeight + deltaY, MOBILE_SHEET_MIN_HEIGHT, maxHeight);

        setPanelSizes((prev) => ({
          ...prev,
          ...(resize.type === 'left-mobile'
            ? { leftSheetHeight: nextHeight }
            : { rightSheetHeight: nextHeight }),
        }));
        return;
      }

      if (resize.type === 'right') {
        const deltaX = resize.startX - event.clientX;
        const bounds = getResponsivePanelBounds('right');
        const nextWidth = clamp(resize.startRightWidth + deltaX, bounds.min, bounds.max);
        setPanelSizes((prev) => ({ ...prev, rightWidth: nextWidth }));
        lastPanelSizesRef.current.rightWidth = nextWidth;
        return;
      }

      if (resize.type === 'asset') {
        const deltaY = event.clientY - resize.startY;
        const nextAssetHeight = resize.startAssetHeight + deltaY;
        const maxAssetHeight = Math.max(
          MIN_ASSET_HEIGHT,
          window.innerHeight - resize.startSlidesHeight - MIN_LAYERS_HEIGHT - RESIZER_SIZE * 2,
        );
        setPanelSizes((prev) => ({
          ...prev,
          assetHeight: clamp(nextAssetHeight, MIN_ASSET_HEIGHT, maxAssetHeight),
        }));
        return;
      }

      if (resize.type === 'slides') {
        const deltaY = event.clientY - resize.startY;
        const nextSlidesHeight = resize.startSlidesHeight + deltaY;
        const maxSlidesHeight = Math.max(
          MIN_SLIDES_HEIGHT,
          window.innerHeight - resize.startAssetHeight - MIN_LAYERS_HEIGHT - RESIZER_SIZE * 2,
        );
        setPanelSizes((prev) => ({
          ...prev,
          slidesHeight: clamp(nextSlidesHeight, MIN_SLIDES_HEIGHT, maxSlidesHeight),
        }));
      }
    };

    const handlePointerUp = () => {
      if (!resizeRef.current) return;
      resizeRef.current = null;
      setResizing(null);
      document.body.classList.remove('is-resizing-horizontal', 'is-resizing-vertical');
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [panelSizes]);

  const handleLeftPanelOpen = () => {
    setPanelSizes((prev) => ({ ...prev, leftWidth: lastPanelSizesRef.current.leftWidth }));
    setLeftPanelOpen(true);
    if (isMobile) setRightPanelOpen(false);
  };

  const handleRightPanelOpen = () => {
    setPanelSizes((prev) => ({ ...prev, rightWidth: lastPanelSizesRef.current.rightWidth }));
    setRightPanelOpen(true);
    if (isMobile) setLeftPanelOpen(false);
  };

  const editorLayoutStyle = {
    '--left-panel-width': `${panelSizes.leftWidth}px`,
    '--right-panel-width': `${panelSizes.rightWidth}px`,
    '--right-sheet-height': `${getMobileSheetStartHeight(panelSizes.rightSheetHeight)}px`,
    '--mobile-sheet-max-height': `${getMobileSheetMaxHeight()}px`,
  };

  const leftPanelStyle = {
    '--left-panel-width': `${panelSizes.leftWidth}px`,
    '--asset-panel-height': `${panelSizes.assetHeight}px`,
    '--slides-panel-height': `${panelSizes.slidesHeight}px`,
    '--left-sheet-height': `${getMobileSheetStartHeight(panelSizes.leftSheetHeight)}px`,
    '--mobile-sheet-max-height': `${getMobileSheetMaxHeight()}px`,
  };

  return (
    <main className="app-shell">
      <Header
        isMenuOpen={mobileMenuOpen}
        onMenuToggle={() => setMobileMenuOpen((prev) => !prev)}
        theme={theme}
        onThemeToggle={() => setTheme((cur) => (cur === 'dark' ? 'light' : 'dark'))}
      />

      <section
        className={[
          'editor-layout',
          `editor-layout--${mode}`,
          isDesktop ? 'is-desktop' : '',
          isCompact ? 'is-compact' : '',
          isTablet ? 'is-tablet' : '',
          isMobile ? 'is-mobile' : '',
          !leftPanelOpen ? 'editor-layout--left-closed' : '',
          !rightPanelOpen ? 'editor-layout--right-closed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label="Редактор карточки товара"
        style={editorLayoutStyle}
      >
        

        

        {isMobile && mobileMenuOpen && (
          <div
            className="mobile-sidebar-backdrop"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <Sidebar
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          activeSection={section}
          onSectionChange={(newSection) => {
            setSection(newSection);
            setLeftPanelOpen(true);
            if (isMobile) {
              setMobileMenuOpen(false);
              setRightPanelOpen(false);
            }
          }}
          onTabClick={() => {
            setLeftPanelOpen(true);
            if (isMobile) {
              setMobileMenuOpen(false);
              setRightPanelOpen(false);
            }
          }}
        />

        <aside className="left-panels" style={leftPanelStyle}>
          <div
            style={{ touchAction: 'none' }}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            className={[
              'panel-width-resizer',
              (resizing === 'left' || resizing === 'left-mobile') ? 'is-resizing' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            role="separator"
            aria-orientation="vertical"
            aria-label="Изменить ширину боковой панели"
            onPointerDown={handleLeftResizeStart}
          >
            <span />
          </div>

          <div className="left-panels__stream">
            <div className="left-panel left-panel--asset">
              <AssetPanel
                section={section}
                onClose={() => setLeftPanelOpen(false)}
                isMobile={isMobile}
              />
            </div>

            <div className="left-panel left-panel--slides">
              <SlidesPanel />
            </div>

            <div className="left-panel left-panel--layers">
              <LayersPanel />
            </div>
          </div>
        </aside>

        <section className="canvas-workspace" aria-label="Рабочая область">
          <CanvasEditor />
        </section>

        <div
          className={[
            'properties-panel-resizer',
            (resizing === 'right' || resizing === 'right-mobile') ? 'is-resizing' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          role="separator"
          aria-orientation="vertical"
          aria-label="Изменить ширину панели свойств"
          onPointerDown={handleRightResizeStart}
          onPointerUp={handleRightResizeEnd}
          onPointerCancel={handleRightResizeEnd}
        >
          <span />
        </div>

        <PropertiesPanel onClose={() => setRightPanelOpen(false)}>
          <div
            style={{ touchAction: 'none' }}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            className={[
              'panel-width-resizer',
              (resizing === 'right' || resizing === 'right-mobile') ? 'is-resizing' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            role="separator"
            aria-orientation="vertical"
            aria-label="Изменить ширину панели свойств"
            onPointerDown={handleRightResizeStart}
          >
            <span />
          </div>
        </PropertiesPanel>
      </section>
    </main>
  );
}
