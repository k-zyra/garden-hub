/* Ładuje fragmenty HTML i uruchamia moduły po gotowej strukturze strony. */
async function loadPartial(target) {
  const name = target.dataset.partial;
  const response = await fetch(`partials/${name}.html`);

  if (!response.ok) {
    throw new Error(`Nie udało się wczytać fragmentu: ${name}`);
  }

  target.innerHTML = await response.text();
}

async function loadScripts(paths) {
  for (const path of paths) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = path;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Nie udało się wczytać skryptu: ${path}`));
      document.body.appendChild(script);
    });
  }
}

async function initializePage() {
  const partialSlots = Array.from(document.querySelectorAll('[data-partial]'));
  await Promise.all(partialSlots.map(loadPartial));

  const loadedPartials = new Set(partialSlots.map(slot => slot.dataset.partial));
  const requiredPartials = [
    'sidebar',
    'header',
    'today',
    'tasks',
    'calendar',
    'gallery',
    'modals'
  ];

  if (!requiredPartials.every(name => loadedPartials.has(name))) return;

  await loadScripts([
    'js/utils.js',
    'js/navigation.js',
    'js/tasks.js',
    'js/calendar.js',
    'js/gallery.js',
    'js/modals.js',
    'js/app.js'
  ]);
}

initializePage().catch(error => {
  document.body.innerHTML = `<p style="padding:24px;font-family:sans-serif">${error.message}</p>`;
});
