const fs = require('fs');

// 1. Чиним PropertiesPanel.jsx
const propPath = 'src/components/PropertiesPanel/PropertiesPanel.jsx';
let pCode = fs.readFileSync(propPath, 'utf-8');

// Возвращаем правильный пропс
pCode = pCode.replace(
  /export default function PropertiesPanel\(\s*\{[^}]*\}\s*\)/,
  'export default function PropertiesPanel({ onClose, children })'
);

// Убеждаемся, что {children} вставлен внутри обоих <aside className="properties-panel">
pCode = pCode.replace(/<aside className="properties-panel">\s*(\{children\})?/g, '<aside className="properties-panel">\n      {children}');

fs.writeFileSync(propPath, pCode, 'utf-8');
console.log('1. PropertiesPanel.jsx приведен в порядок');

// 2. Чиним App.jsx
const appPath = 'src/app/App.jsx';
let aCode = fs.readFileSync(appPath, 'utf-8');

// Находим кусок от ресайзера до закрытия PropertiesPanel
const brokenChunkRegex = /<div[\s\S]*?properties-panel-resizer[\s\S]*?<\/PropertiesPanel>|<div[\s\S]*?properties-panel-resizer[\s\S]*?<PropertiesPanel[\s\S]*?\/>/;

const properPropertiesBlock = `<PropertiesPanel
              onClose={() =>
                  setRightPanelOpen(false)
              }
          >
            <div
                className={[
                  'properties-panel-resizer',
                  (resizing === 'right' || resizing === 'right-mobile')
                      ? 'is-resizing'
                      : '',
                ]
                    .filter(Boolean)
                    .join(' ')}
                role="separator"
                aria-orientation="vertical"
                aria-label="Изменить ширину панели свойств"
                onPointerDown={
                  handleRightResizeStart
                }
                onPointerUp={
                  handleRightResizeEnd
                }
                onPointerCancel={
                  handleRightResizeEnd
                }
            >
              <span />
            </div>
          </PropertiesPanel>`;

if (brokenChunkRegex.test(aCode)) {
  aCode = aCode.replace(brokenChunkRegex, properPropertiesBlock);
  fs.writeFileSync(appPath, aCode, 'utf-8');
  console.log('2. App.jsx закрывающие теги и разметка исправлены');
} else {
  console.log('Внимание: целевой фрагмент в App.jsx не совпал');
}
