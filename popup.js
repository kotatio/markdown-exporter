const statusEl = document.getElementById('status');
const exportBtn = document.getElementById('exportBtn');
const pageTitleEl = document.getElementById('pageTitle');

function setStatus(msg, type = '') {
  statusEl.textContent = msg;
  statusEl.className = 'status ' + type;
}

// Show current page title
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  if (tabs[0]) {
    pageTitleEl.textContent = tabs[0].title || 'Sans titre';
  }
});

exportBtn.addEventListener('click', async () => {
  exportBtn.disabled = true;
  setStatus('Extraction en cours...');

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Inject Turndown + extraction script
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['turndown.js']
    });

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });

    const data = results[0]?.result;
    if (!data || !data.markdown) {
      throw new Error('Aucun contenu extrait');
    }

    // Build the final markdown with academic-style header
    const lines = [];
    lines.push('---');
    lines.push(`title: "${data.title}"`);
    if (data.author) lines.push(`author: "${data.author}"`);
    if (data.date) lines.push(`date: "${data.date}"`);
    lines.push(`source: ${data.url}`);
    lines.push(`exported: ${new Date().toISOString().split('T')[0]}`);
    if (data.siteName) lines.push(`site: "${data.siteName}"`);
    lines.push('---');
    lines.push('');
    lines.push(`# ${data.title}`);
    lines.push('');

    // Metadata line under title
    const meta = [];
    if (data.author) meta.push(data.author);
    if (data.date) meta.push(data.date);
    if (data.siteName) meta.push(data.siteName);
    if (meta.length) {
      lines.push(`*${meta.join(' | ')}*`);
      lines.push('');
    }

    lines.push(data.markdown);

    const markdown = lines.join('\n');

    // Trigger download
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const filename = slugify(data.title) + '.md';

    await chrome.downloads.download({
      url: url,
      filename: filename,
      saveAs: true
    });

    setStatus('Exporte.', 'success');
  } catch (err) {
    setStatus(err.message, 'error');
    console.error(err);
  } finally {
    exportBtn.disabled = false;
  }
});

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 80);
}
