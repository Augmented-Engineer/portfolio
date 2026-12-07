import localforage from 'localforage';
import { RoadmapDataSchema, ValidatedRoadmapData } from './schema';

localforage.config({
  name: 'LifeRoadmap',
  storeName: 'roadmap_db',
  description: 'Асинхронное хранилище целей и задач'
});

export const storage = {
  async save(key: string, data: any): Promise<void> {
    try {
      await localforage.setItem(key, data);
    } catch (error) {
      console.error('[DB Save Error]:', error);
    }
  },

  async load<T>(key: string, fallback: T): Promise<T> {
    try {
      const data = await localforage.getItem<T>(key);
      return data !== null ? data : fallback;
    } catch (error) {
      console.error('[DB Load Error]:', error);
      return fallback;
    }
  },

  validateImport(jsonString: string): ValidatedRoadmapData | null {
    try {
      const parsed = JSON.parse(jsonString);
      
      // Нормализация: если пришел объект {goals: [...]}, берем массив, иначе берем сам массив
      const targetData = (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.goals) 
        ? parsed.goals 
        : parsed;

      if (!Array.isArray(targetData)) {
         console.error('Invalid structure: root is not an array');
         return null;
      }

      const result = RoadmapDataSchema.safeParse(targetData);
      
      if (!result.success) {
        console.error('Validation errors:', result.error.format());
        return null;
      }
      return result.data;
    } catch (e) {
      console.error('JSON Parse error:', e);
      return null;
    }
  }
};
