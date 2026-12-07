export interface RepoDocFile {
  path: string;
  exists: boolean;
  content: string;
}

export interface RepoDocsResponse {
  exists: boolean;
  rootPath?: string;
  files: RepoDocFile[];
}

export const projectDocsService = {
  async fetchDocs(rootPath: string, projectName: string): Promise<RepoDocsResponse> {
    const res = await fetch(`/api/project-docs?rootPath=${encodeURIComponent(rootPath)}&name=${encodeURIComponent(projectName)}`);
    if (!res.ok) throw new Error('Не удалось получить файлы проекта');
    return res.json();
  },

  async saveFile(rootPath: string, filePath: string, content: string): Promise<void> {
    const res = await fetch('/api/project-docs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rootPath, filePath, content }),
    });
    if (!res.ok) throw new Error('Ошибка записи файла на диск');
  },

  async initScaffolding(rootPath: string, projectName: string): Promise<void> {
    const res = await fetch('/api/project-docs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rootPath, projectName, isInit: true }),
    });
    if (!res.ok) throw new Error('Ошибка создания шаблонов документации');
  }
};
