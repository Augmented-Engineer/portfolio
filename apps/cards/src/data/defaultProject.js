const createId = (prefix) => prefix + '-' + (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8); return v.toString(16); }));

export const createEmptySlide = (name = 'Новый слайд') => ({
  id: createId('slide'),
  name,
  elements: [],
});

const defaultProject = {
  id: 'project-cardcraft-demo',
  name: 'Мой проект',
  width: 1080,
  height: 1350,
  background: '#ECEDE0',
  slides: [
    {
      id: 'slide-main',
      name: 'Главная',
      elements: [
        { id: 'main-kicker', type: 'text', text: 'НОВАЯ КОЛЛЕКЦИЯ  /  2024', x: 74, y: 74, fontSize: 20, fontFamily: 'Inter', fill: '#6B8263', letterSpacing: 3 },
        { id: 'main-title', type: 'text', text: 'Твоя', x: 74, y: 250, fontSize: 148, fontFamily: 'Inter', fontStyle: 'bold', fill: '#263226', letterSpacing: -8 },
        { id: 'main-accent', type: 'text', text: 'естественность.', x: 74, y: 380, fontSize: 112, fontFamily: 'Georgia', fontStyle: 'italic', fill: '#708C65', letterSpacing: -6 },
        { id: 'main-circle', type: 'circle', x: 796, y: 679, radius: 223, fill: '#B6C9A9', opacity: 0.8 },
        { id: 'main-bottle', type: 'rectangle', x: 648, y: 542, width: 218, height: 470, fill: '#E7DABD', cornerRadius: 58, rotation: 8, shadowColor: '#4F5D45', shadowBlur: 30, shadowOpacity: 0.18, shadowOffsetX: 13, shadowOffsetY: 18 },
        { id: 'main-cap', type: 'rectangle', x: 710, y: 503, width: 96, height: 54, fill: '#AA9D85', cornerRadius: 8, rotation: 8 },
        { id: 'main-brand', type: 'text', text: 'GLOW', x: 695, y: 726, fontSize: 39, fontFamily: 'Georgia', fill: '#746750', rotation: 8 },
        { id: 'main-copy', type: 'text', text: 'Сияние, которое начинается\\nс заботы о себе', x: 74, y: 1100, fontSize: 27, fontFamily: 'Inter', fill: '#526251', lineHeight: 1.35 },
        { id: 'main-footer', type: 'text', text: 'PLANT-BASED FORMULA', x: 74, y: 1236, fontSize: 16, fontFamily: 'Inter', fill: '#74836D', letterSpacing: 2 },
        { id: 'main-index', type: 'text', text: '01', x: 931, y: 1221, fontSize: 35, fontFamily: 'Inter', fill: '#263226' },
      ],
    },
    { id: 'slide-benefits', name: 'Преимущества', elements: [] },
    { id: 'slide-specs', name: 'Характеристики', elements: [] },
  ],
};

export default defaultProject;
