import './Sidebar.scss';

const items = [
  { label: 'Создать', icon: '＋' },
  { label: 'Шаблоны', icon: '▦' },
  { label: 'Фото', icon: '◉' },
  { label: 'Элементы', icon: '◇' },
  { label: 'Текст', icon: 'T' },
  { label: 'Фигуры', icon: '□' },
  { label: 'Иконки', icon: '☆' },
  { label: 'Фон', icon: '◒' },
  { label: 'Слои', icon: '☰' },
];

export default function Sidebar({ activeSection, onSectionChange, onTabClick , isOpen, onClose}) {
  return (
    <nav className={`sidebar ${isOpen ? "is-open" : ""}`} aria-label="Инструменты редактора">
      {onClose && (
        <button
          type="button"
          className="sidebar__close-mobile"
          onClick={onClose}
          aria-label="Закрыть меню"
        >
          ✕
        </button>
      )}
      <div className="sidebar__items">
        {items.map((item) => (
          <button
            className={'sidebar__item ' + (activeSection === item.label ? 'is-active' : '')}
            type="button"
            title={item.label}
            key={item.label}
            onClick={() => {
              onSectionChange(item.label);
              if (onTabClick) {
                onTabClick(item.label);
              }
            }}
          >
            <span aria-hidden="true">{item.icon}</span>
            <small>{item.label}</small>
          </button>
        ))}
      </div>
    </nav>
  );
}
