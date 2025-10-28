// public/app.js

const ACCORDION = document.getElementById('accordion');
const IFRAME = document.getElementById('pdfFrame');
const EMPTY = document.getElementById('empty');
const PDF_VIEWER_HTML = './vendor/pdfjs/web/viewer.html';

// Получить имя файла без расширения
function fileDisplayName(relPath) {
  const base = relPath.split('/').pop();
  return decodeURIComponent(base.replace(/\.pdf$/i, ''));
}

// Создать одну секцию
function renderSection(sectionName, files) {
  const details = document.createElement('details');
  details.className = 'details';

  const summary = document.createElement('summary');
  summary.innerHTML = `
    <svg class="chev" width="14" height="14" viewBox="0 0 20 20" fill="none">
      <path d="M7 5l6 5-6 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
    </svg>
    <span>${sectionName}</span>
  `;
  details.appendChild(summary);

  // Клик по summary: закрываем все другие секции, а эту — открываем/закрываем вручную
  summary.addEventListener('click', (e) => {
    e.preventDefault();
    const isOpen = details.hasAttribute('open');

    // Закрыть все секции
    document.querySelectorAll('#accordion details[open]').forEach((d) => {
      d.removeAttribute('open');
    });

    if (!isOpen) {
      details.setAttribute('open', '');
    }
  });

  const list = document.createElement('div');
  list.className = 'files';

  files.forEach((relPath) => {
    const link = document.createElement('a');
    link.className = 'file';
    link.href = '#';
    link.dataset.file = relPath;

    const name = fileDisplayName(relPath);

    link.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" stroke="currentColor" stroke-width="1.6"></path>
        <path d="M14 2v6h6" stroke="currentColor" stroke-width="1.6"></path>
      </svg>
      <span>${name}</span>
      <span class="badge">PDF</span>
    `;

    link.addEventListener('click', (e) => {
      e.preventDefault();

      // Подготавливаем путь к файлу
      const relEncoded = link.dataset.file;
      const decoded = decodeURIComponent(relEncoded);
      const pathWithoutDot = decoded.replace(/^\.\//, '');
      const relativeToViewer = '../../../' + pathWithoutDot;
      const encoded = encodeURIComponent(relativeToViewer);
      const viewerUrl = `${PDF_VIEWER_HTML}?file=${encoded}`;

      // Открываем PDF во фрейме
      IFRAME.src = viewerUrl;
      IFRAME.style.display = 'block';
      EMPTY.style.display = 'none';

      // Снимаем подсветку со всех файлов
      document.querySelectorAll('.file.active').forEach((el) => el.classList.remove('active'));
      link.classList.add('active');

      // Помечаем соответствующий раздел как активный, остальные снимаем
      document.querySelectorAll('#accordion .details').forEach((d) => {
        d.classList.remove('active-section');
      });
      details.classList.add('active-section');
    });

    list.appendChild(link);
  });

  details.appendChild(list);
  return details;
}

// Составить секции из manifest.json
async function init() {
  try {
    const res = await fetch('./docs/manifest.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('manifest.json не найден');
    const manifest = await res.json();

    const sections = manifest.sections || {};
    const order = ['HR', 'Dispatchers', 'Accounting', 'IT', 'Semi trucks'];
    const sorted = Object.keys(sections).sort((a, b) => {
      const ai = order.indexOf(a);
      const bi = order.indexOf(b);
      if (ai === -1 && bi === -1) return a.localeCompare(b);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });

    sorted.forEach((sectionName) => {
      const files = sections[sectionName] || [];
      const el = renderSection(sectionName, files);
      ACCORDION.appendChild(el);
    });
  } catch (err) {
    console.error(err);
    ACCORDION.innerHTML = `
      <div style="padding:12px 16px;color:#b91c1c">
        Ошибка загрузки manifest.json. Выполни <code>npm run manifest</code>.
      </div>
    `;
  }
}

init();
