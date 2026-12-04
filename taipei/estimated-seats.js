(() => {
  const search = document.querySelector('#estimated-seats-search');
  if (!search || typeof taipeiPlacement116 === 'undefined') return;

  const categories = [
    '視覺障礙組', '聽語障礙組', '肢障腦麻病弱組', '情緒行為障礙組',
    '學習障礙組', '自閉症組', '其他障礙組'
  ];
  const { schools, rows } = taipeiPlacement116;
  const form = search.querySelector('form');
  const fields = [...form.querySelectorAll('select')];
  const table = search.querySelector('table');
  const body = table.tBodies[0];
  const amount = table.querySelector('#estimated-seats-amount');
  const status = search.querySelector('#estimated-seats-status');
  const empty = search.querySelector('.estimated-seats-empty');
  const pages = search.querySelector('.estimated-seats-pages');
  const pageLabel = pages.querySelector('span');
  const pageButtons = [...pages.querySelectorAll('button')];
  const pdf = document.querySelector('#estimated-seats-pdf').href;
  const pageSize = 20;
  let page = 1;

  const alphabetize = values => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
  const optionValues = {
    category: categories.map((label, index) => [index, label]),
    group: [...new Set(rows.map(row => row.group))].map(value => [value, value]),
    program: alphabetize(rows.map(row => row.program)).map(value => [value, value]),
    school: Object.entries(schools)
      .sort(([, a], [, b]) => a.shortName.localeCompare(b.shortName, 'zh-Hant'))
      .map(([code, school]) => [code, `${school.shortName}（${school.district}）`]),
    district: alphabetize(Object.values(schools).map(school => school.district)).map(value => [value, value]),
    kind: [...new Set(rows.map(row => row.kind))].map(value => [value, value])
  };
  for (const field of fields) {
    for (const [value, label] of optionValues[field.name]) field.add(new Option(label, value));
  }

  function makeSource(pdfPage, label) {
    const link = document.createElement('a');
    link.href = `${pdf}#page=${pdfPage}`;
    link.textContent = `${label}・第 ${pdfPage + 29} 頁`;
    link.target = '_blank';
    link.rel = 'noreferrer';
    return link;
  }

  function makeRow(row, index) {
    const school = schools[row.school];
    const tr = document.createElement('tr');
    const description = document.createElement('th');
    description.scope = 'row';
    const schoolName = document.createElement('strong');
    schoolName.textContent = school.name;
    const program = document.createElement('span');
    program.className = 'estimated-seats-program';
    program.textContent = [row.program, row.condition].filter(Boolean).join('・');
    const meta = document.createElement('span');
    meta.className = 'estimated-seats-meta';
    meta.textContent = [school.district, row.group, row.kind === row.group ? '' : row.kind].filter(Boolean).join('・');
    description.append(schoolName, program, meta);
    if (school.note || row.tracks) {
      const note = document.createElement('span');
      note.className = 'estimated-seats-meta estimated-seats-note';
      note.textContent = [school.note, row.tracks && `${row.tracks} 實際開班依當年選修情形。`]
        .filter(Boolean).join(' ');
      description.append(note);
    }
    const links = document.createElement('span');
    links.className = 'estimated-seats-sources';
    links.append(makeSource(index === 7 ? school.page : row.page, '官方 PDF'));
    if (index !== 7 && (school.note || row.tracks || row.condition)) {
      links.append(makeSource(school.page, '校科表'));
    }
    if (row.conditionPage) links.append(makeSource(row.conditionPage, '群科表'));
    if (row.tracks) links.append(makeSource(42, '綜高學程表'));
    description.append(links);

    const seats = document.createElement('td');
    seats.textContent = row.counts ? `${row.counts[index]} 名` : '待確認';
    tr.append(description, seats);
    return tr;
  }

  function render() {
    const values = Object.fromEntries(new FormData(form));
    const index = values.category === '' ? 7 : Number(values.category);
    const filtered = rows.filter(row => {
      const school = schools[row.school];
      return (!values.group || row.group === values.group)
        && (!values.program || row.program === values.program)
        && (!values.school || row.school === values.school)
        && (!values.district || school.district === values.district)
        && (!values.kind || row.kind === values.kind)
        && (index === 7 || values.school || !row.counts || row.counts[index] > 0);
    });
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, totalPages);
    const start = (page - 1) * pageSize;
    const visible = filtered.slice(start, start + pageSize);
    const selectedCategory = categories[index];
    amount.textContent = selectedCategory ? '類組預估名額' : '預估合計';
    const mode = selectedCategory
      ? `${selectedCategory}${values.school ? '（含 0 名）' : '（列出有名額的校科）'}`
      : '各科預估合計';
    const schoolCount = new Set(filtered.map(row => row.school)).size;
    status.textContent = `${mode}｜${schoolCount} 所學校、${filtered.length} 筆校科`
      + (filtered.length > pageSize ? `｜第 ${page}／${totalPages} 頁` : '');
    body.replaceChildren(...visible.map(row => makeRow(row, index)));
    table.hidden = filtered.length === 0;
    empty.hidden = filtered.length !== 0;
    pages.hidden = totalPages === 1;
    pageLabel.textContent = `第 ${page}／${totalPages} 頁`;
    pageButtons[0].disabled = page === 1;
    pageButtons[1].disabled = page === totalPages;
  }

  function updateFilters() {
    page = 1;
    render();
  }

  form.addEventListener('change', updateFilters);
  form.addEventListener('reset', () => queueMicrotask(updateFilters));
  empty.querySelector('button').addEventListener('click', () => {
    form.reset();
    fields[0].focus();
  });
  for (const button of pageButtons) {
    button.addEventListener('click', () => {
      page += Number(button.dataset.pageStep);
      render();
      table.querySelector('thead').scrollIntoView({ block: 'start' });
    });
  }

  form.after(document.querySelector('#estimated-seats-rules'));
  render();
  search.hidden = false;
  document.querySelector('#estimated-seats-fallback').hidden = true;
  // The timeline replaces its source table on load, moving the section below it.
  if (location.hash === '#estimated-seats') {
    requestAnimationFrame(() => document.querySelector('#estimated-seats').scrollIntoView());
  }
})();
