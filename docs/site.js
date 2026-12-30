{
  const form = document.getElementById('consult');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const note = document.getElementById('f-note'), to = form.dataset.to;
    if (!to) { note.textContent = note.dataset.off; return; }
    const lines = [...form.querySelectorAll('input,select,textarea')].map(x => `${form.querySelector(`label[for="${x.id}"]`).textContent}: ${x.value}`);
    location.href = `mailto:${to}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    note.textContent = `${note.dataset.opened} ${to}`;
  });
}
