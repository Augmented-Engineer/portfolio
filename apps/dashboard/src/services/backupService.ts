import { AppData } from '../types';

export interface FullBackupPayload {
  version: string;
  exportedAt: string;
  accentColor?: string;
  isDarkMode?: boolean;
  data: AppData;
}

export const backupService = {
  // Экспорт данных в JSON-файл
  exportToFile(data: AppData, accentColor: string, isDarkMode: boolean) {
    const payload: FullBackupPayload = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      accentColor,
      isDarkMode,
      data,
    };

    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const dateStr = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `projectpulse_backup_${dateStr}.json`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  // Чтение и валидация импортируемого файла
  parseBackupFile(file: File): Promise<FullBackupPayload> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const parsed = JSON.parse(content);

          // Проверка структуры: либо полный бэкап с метаданными, либо чистый AppData
          if (parsed && typeof parsed === 'object') {
            if (parsed.data && Array.isArray(parsed.data.projects) && Array.isArray(parsed.data.tasks)) {
              resolve(parsed as FullBackupPayload);
              return;
            } else if (Array.isArray(parsed.projects) && Array.isArray(parsed.tasks)) {
              // Фоллбек, если загружен сырой AppData
              resolve({
                version: '1.0.0',
                exportedAt: new Date().toISOString(),
                data: parsed as AppData,
              });
              return;
            }
          }
          reject(new Error('Некорректная структура файла резервной копии'));
        } catch {
          reject(new Error('Ошибка чтения JSON файла'));
        }
      };
      reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
      reader.readAsText(file);
    });
  },
};
