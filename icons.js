// Drawn at 24 px on a shared stroke grid.
const paths = {
  sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  calendar:'<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M7 2v5m10-5v5M3 10h18m-14 4h1m3 0h1m3 0h1m-9 3.5h1m3 0h1"/>',
  journal:'<path d="M5 4h14v17H6a2.5 2.5 0 0 1-2.5-2.5v-13A1.5 1.5 0 0 1 5 4ZM4 18a2 2 0 0 1 2-2h13M8 4v12m3-8h5m-5 3h3"/>',
  book:'<path d="M2 4c4.5-1 8 .2 10 2.3C14 4.2 17.5 3 22 4v14.7c-4.5-1.2-8 .1-10 2.1-2-2-5.5-3.3-10-2.1ZM12 6.3v14.5"/>',
  settings:'<path d="M3 7h4.2M13 7h8M3 17h8m6 0h4"/><circle cx="10" cy="7" r="2.7"/><circle cx="14" cy="17" r="2.7"/>',
  star:'<path d="M12 1.8c1.6 7 3.2 8.6 10.2 10.2-7 1.6-8.6 3.2-10.2 10.2C10.4 15.2 8.8 13.6 1.8 12 8.8 10.4 10.4 8.8 12 1.8Z" fill="currentColor" stroke="none"/>',
  stars:'<path d="M9 4c1.4 6.1 2.8 7.5 8.9 8.9C11.8 14.3 10.4 15.7 9 22c-1.4-6.3-2.8-7.7-8-9.1 5.2-1.4 6.6-2.8 8-8.9Z"/><path d="M18 2v7m-3.5-3.5h7M19 17v4m-2-2h4"/>',
  leaf:'<path d="M20 3C15 7 4 3 4 13a7 7 0 0 0 8 7C21 19 21 10 20 3ZM3 22l12-12"/>',
  photo:'<rect x="2.5" y="3.5" width="19" height="17" rx="3"/><circle cx="8" cy="9" r="1.6"/><path d="m3 18 6-5 3.4 3 4.4-5 4.7 5"/>',
  heart:'<path d="M12 21C8 18 2 13.4 2 8a5.6 5.6 0 0 1 10-3.1A5.6 5.6 0 0 1 22 8c0 5.4-6 10-10 13Z"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  close:'<path d="M5.5 5.5l13 13m0-13-13 13"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  left:'<path d="m15 5-7 7 7 7"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  arrow:'<path d="M3.5 12h17m-7-7 7 7-7 7"/>',
  diagonal:'<path d="M5.5 18.5 18 6M7 6h11v11"/>',
  edit:'<path d="m4 15 12-12a2.1 2.1 0 0 1 3 0l2 2a2.1 2.1 0 0 1 0 3L9 20l-6 1Zm9.5-9.5 5 5M3.8 15.8l4.4 4.4"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  list:'<rect x="4" y="4" width="16" height="18" rx="3"/><rect x="8" y="2" width="8" height="4" rx="1.5" fill="var(--card,white)"/><path d="m8 13 3 3 5-6"/>',
  file:'<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9ZM13 2v7h7M8 13h8m-8 4h6"/>',
  cup:'<path d="M3 9h14v4a7 7 0 0 1-14 0Zm14 1h2a3 3 0 0 1 0 6h-2.6M6 3c-2.5 2 1.5 2.2 0 3m4-4c-2.5 2 1.5 2.2 0 4m4-3c-2.5 2 1.5 2.2 0 3"/>',
  plane:'<path d="m14 10 5-5c4-3 5 0 2 3l-5 5 2 7-2 2-4-6-5 3-1 3-2-3-3-2 3-1 4-5-6-4 2-2 7 2Z"/>',
  home:'<path d="m2 11 10-9 10 9M5 9v11a1 1 0 0 0 1 1h4v-7h4v7h4a1 1 0 0 0 1-1V9"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  alert:'<circle cx="12" cy="12" r="10"/><path d="M12 6v7m0 4v.2"/>',
  message:'<path d="M4 18a9.5 9.5 0 1 1 5 3L3 22Z"/><path d="M8 10h8m-8 4h6"/>',
  download:'<path d="M12 2v13m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  ruler:'<path d="M3 7h18v10H3ZM7 7v4m3-4v2m4-2v4m3-4v2"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18.5h2"/>'
};

export function icon(name) {
  return `<svg class="ico ico-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
