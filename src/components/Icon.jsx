const paths = {
  cube: 'M12 2 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  down: 'M12 3v17m-6-6 6 6 6-6',
  LinkedIn: 'M4 8v12M4 4v.1M9 20V8m0 5c0-6.5 10-7 10 0v7',
  GitHub: 'M9 21.5v-3c0-1 .2-1.5.7-2-3.6-.4-6.2-1.8-6.2-6 0-1.3.5-2.5 1.5-3.5-.4-1.1-.4-2.4.1-3.6 1.5-.1 3.3.9 4.1 1.5a12 12 0 0 1 5.6 0c1-.7 2.7-1.6 4.1-1.5.5 1.2.5 2.5.1 3.6 1 1 1.5 2.2 1.5 3.5 0 4.2-2.6 5.6-6.2 6 .5.5.7 1 .7 2v3M9 19c-4 1.5-4-2.5-6.5-3',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  external: 'M6 18 18 6M7 6h11v11',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'm5 5 14 14M5 19 19 5',
  moon: 'M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  star: 'm12 2 3 6.5 7 .9-5.2 5 1.4 7-6.2-3.5-6.2 3.5 1.4-7-5.2-5 7-.9Z',
}

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
