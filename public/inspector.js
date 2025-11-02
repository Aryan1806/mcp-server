const form = document.getElementById('searchForm');
const output = document.getElementById('output');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fileInput = document.getElementById('fileInput');
  const keywordEl = document.getElementById('keyword');

  if (!fileInput.files.length) {
    output.innerHTML = '<div style="color:crimson">No file selected</div>';
    return;
  }

  const formData = new FormData();
  formData.append('file', fileInput.files[0]);
  formData.append('keyword', keywordEl.value);

  output.innerHTML = '<em>Searching...</em>';

  try {
    const res = await fetch('/search', { method: 'POST', body: formData });
    const json = await res.json();
    if (!res.ok) {
      output.innerHTML = `<div style="color:crimson">${json.error || 'Error'}</div>`;
      return;
    }

    const matches = json.matches;
    if (!matches.length) {
      output.innerHTML = `<div>No matches found for "<strong>${json.keyword}</strong>"</div>`;
      return;
    }

    const linesHtml = matches.map(m => `<div>Line ${m.line}: <pre>${escapeHtml(m.text)}</pre></div>`).join('');
    output.innerHTML = `<div>Found ${matches.length} matches for "<strong>${json.keyword}</strong>":</div>${linesHtml}`;
  } catch (err) {
    console.error(err);
    output.innerHTML = `<div style="color:crimson">Request failed</div>`;
  }
});

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
