const paths = {
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5m8-5v5',
  check: 'm5 12 4 4 10-10',
  close: 'm6 6 12 12M18 6 6 18',
  download: 'M12 3v11m-4-4 4 4 4-4M5 14v5h14v-5',
  pdf: 'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6',
  pencil: 'm15 5 4 4 M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15z',
  trash: 'M4 6h16M9 6V3h6v3M7 6l1 15h8l1-15M10 10v7m4-7v7',
  xlsx: 'M5 3h9l5 5v13H5zM14 3v6h5M8 12h8v6H8zM8 15h8m-4-3v6',
}

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
}
