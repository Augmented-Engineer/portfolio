const STORAGE_KEY = 'cardcraft-project';
const STORAGE_VERSION = 1;

export function saveProject(project) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, project }));
    return true;
  } catch (error) {
    console.warn('CARDCRAFT: не удалось сохранить проект.', error);
    return false;
  }
}

export function loadProject() {
  try {
    const rawProject = localStorage.getItem(STORAGE_KEY);
    if (!rawProject) return null;

    const saved = JSON.parse(rawProject);
    if (saved.version !== STORAGE_VERSION || !saved.project?.slides?.length) return null;

    return saved.project;
  } catch (error) {
    console.warn('CARDCRAFT: не удалось восстановить проект.', error);
    return null;
  }
}

export function deleteProject() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.warn('CARDCRAFT: не удалось удалить сохранённый проект.', error);
    return false;
  }
}
