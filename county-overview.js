(() => {
  const quickLinks = document.querySelector('.county-quick-links');
  if (!quickLinks) return;

  // The table is also the destination when the shared timeline is unavailable.
  for (const link of quickLinks.querySelectorAll('[data-county-stage]')) {
    const stage = document.getElementById(`schedule-${link.dataset.countyStage}`);
    if (!stage) continue;
    link.hash = stage.id;
    link.addEventListener('click', () => { stage.open = true; });
  }

  function openDisclosure(hash) {
    const target = document.getElementById(hash.slice(1));
    const disclosure = target?.closest('details[data-county-disclosure]');
    if (!disclosure) return;
    disclosure.open = true;
    requestAnimationFrame(() => {
      disclosure.querySelector('summary').focus({ preventScroll: true });
      disclosure.scrollIntoView({ block: 'start' });
    });
  }

  quickLinks.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) openDisclosure(link.hash);
  });
  window.addEventListener('hashchange', () => openDisclosure(location.hash));
  openDisclosure(location.hash);

  const summary = document.querySelector('.county-date-summary');
  const list = summary.querySelector('dl');
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const { year, month, day } = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]));
  const localDate = `${year}-${month}-${day}`;

  for (const row of document.querySelectorAll('.schedule-table [data-overview-label]')) {
    const dateCell = row.cells[1];
    const [start, end] = dateCell.querySelectorAll('time[datetime]');
    if (!start || (end || start).dateTime < localDate) continue;
    const label = document.createElement('dt');
    const dates = document.createElement('dd');
    label.textContent = row.dataset.overviewLabel;
    dates.append(start.cloneNode(true));
    if (end) dates.append('–', end.cloneNode(true));
    const note = dateCell.querySelector('small');
    if (note) {
      const detail = document.createElement('span');
      detail.textContent = note.textContent.trim();
      dates.append(detail);
    }
    list.append(label, dates);
  }
  summary.hidden = !list.children.length;
})();
