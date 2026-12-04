(() => {
  const quickLinks = document.querySelectorAll('[data-taipei-stage]');
  quickLinks.forEach(link => {
    const id = `schedule-${link.dataset.taipeiStage}`;
    const stage = document.getElementById(id);
    if (!stage) return;
    link.hash = id;
    link.addEventListener('click', () => { stage.open = true; });
  });

  const notice = document.querySelector('.taipei-registration');
  const calendarParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const { year, month, day } = Object.fromEntries(calendarParts.map(({ type, value }) => [type, value]));
  const localDate = `${year}-${month}-${day}`;
  const registrationList = notice.querySelector('dl');
  for (const row of document.querySelectorAll('.schedule-table [data-recent-registration]')) {
    const [start, end] = row.cells[1].querySelectorAll('time[datetime]');
    const route = row.cells[0].querySelector('small');
    if (!route || !start || !end || end.dateTime < localDate) continue;
    const label = document.createElement('dt');
    label.textContent = route.textContent.trim();
    const dates = document.createElement('dd');
    dates.append(start.cloneNode(true), '–', end.cloneNode(true));
    registrationList.append(label, dates);
  }
  notice.hidden = !registrationList.children.length;

  const schoolDetails = document.querySelector('#tmsb-details');
  function openSchoolDetails() {
    if (location.hash !== '#tmsb-details' && location.hash !== '#tmsb-title') return;
    schoolDetails.open = true;
    requestAnimationFrame(() => {
      schoolDetails.querySelector('summary').focus({ preventScroll: true });
      schoolDetails.scrollIntoView({ block: 'start' });
    });
  }
  window.addEventListener('hashchange', openSchoolDetails);
  openSchoolDetails();
})();
