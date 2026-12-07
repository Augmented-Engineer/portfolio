import { ProjectDoc, DocVersion } from '../types';

export function printDocumentOnly(doc: ProjectDoc, version: DocVersion, projectName: string) {
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  if (!printWindow) {
    alert('Пожалуйста, разрешите всплывающие окна для печати документа.');
    return;
  }

  const htmlContent = `
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>${doc.title} - ${version.version}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 20mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.6;
      padding: 10px;
    }
    .header {
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 16px;
      margin-bottom: 24px;
    }
    .badges {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 10px;
      font-size: 13px;
      color: #64748b;
    }
    .badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 12px;
      background: #eff6ff;
      color: #2563eb;
      border: 1px solid #bfdbfe;
    }
    h1 {
      font-size: 26px;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.3;
    }
    .changelog-box {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 24px;
    }
    .changelog-title {
      font-size: 12px;
      font-weight: 700;
      color: #b45309;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 8px;
    }
    .changelog-text {
      font-size: 13px;
      color: #451a03;
      white-space: pre-line;
    }
    .section-title {
      font-size: 12px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 10px;
    }
    .spec-body {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 20px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 13px;
      color: #1e293b;
      white-space: pre-line;
      line-height: 1.7;
    }
    .footer {
      margin-top: 30px;
      padding-top: 14px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="badges">
      <span class="badge">${version.version}</span>
      <span>• Проект: <strong>${projectName}</strong></span>
      <span>• Категория: ${doc.category}</span>
    </div>
    <h1>${version.title}</h1>
  </div>

  ${
    version.changelog
      ? `
  <div class="changelog-box">
    <div class="changelog-title">Изменения в версии ${version.version}</div>
    <div class="changelog-text">${version.changelog}</div>
  </div>`
      : ''
  }

  <div class="section-title">Текст спецификации</div>
  <div class="spec-body">${version.content}</div>

  <div class="footer">
    <span>Дата редакции: ${version.createdAt}</span>
    <span>Категория: ${doc.category}</span>
  </div>

  <script>
    window.onload = function() {
      window.print();
      window.onafterprint = function() {
        window.close();
      };
    };
  </script>
</body>
</html>
`;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
