import { ProjectDoc, DocVersion } from '../types';

export function downloadDocAsMarkdown(doc: ProjectDoc, version: DocVersion, projectName: string) {
  const content = `# ${version.title}

> **Проект:** ${projectName}  
> **Категория:** ${doc.category}  
> **Версия:** ${version.version}  
> **Дата релиза:** ${version.createdAt}  

---

${version.changelog ? `## Список изменений (Changelog)\n\n${version.changelog}\n\n---\n` : ''}

## Спецификация и документация

${version.content}
`;

  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  // Санитизация имени файла
  const safeTitle = `${doc.title}_${version.version}`.replace(/[^a-zA-Z0-9а-яА-ЯёЁ_-]/g, '_');
  link.href = url;
  link.download = `${safeTitle}.md`;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
