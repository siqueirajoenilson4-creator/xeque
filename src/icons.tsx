import type { ReactNode } from 'react'
import { defaultPieces } from 'react-chessboard'
import type { Color } from './types'

const svg = (children: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

export const Icons = {
  back: svg(<path d="M15 5l-7 7 7 7" />),
  undo: svg(
    <>
      <path d="M8 5L4 9l4 4" />
      <path d="M4 9h10a6 6 0 010 12h-3" />
    </>,
  ),
  hint: svg(
    <>
      <path d="M9.5 18h5M10.500 21h3" />
      <path d="M9 15.200a6.500 6.500 0 116 0V18H9z" />
    </>,
  ),
  flip: svg(
    <>
      <path d="M7 20V5M3.500 8.500L7 5l3.500 3.500" />
      <path d="M17 4v15M13.500 15.500L17 19l3.500-3.500" />
    </>,
  ),
  sideBottom: svg(
    <>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <path d="M5 15h14v3.500a1.500 1.500 0 01-1.500 1.500h-11A1.500 1.500 0 015 18.500z" fill="currentColor" />
    </>,
  ),
  sideTop: svg(
    <>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <path d="M5 9h14V5.500A1.500 1.500 0 0017.500 4h-11A1.500 1.500 0 005 5.500z" fill="currentColor" />
    </>,
  ),
  flag: svg(
    <>
      <path d="M6 21V4" />
      <path d="M6 4.500c4-2 7 2 12 0v9c-5 2-8-2-12 0" />
    </>,
  ),
  plus: svg(<path d="M12 5v14M5 12h14" />),
  soundOn: svg(
    <>
      <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" />
      <path d="M15.500 9a4.200 4.200 0 010 6M18 6.500a8 8 0 010 11" />
    </>,
  ),
  soundOff: svg(
    <>
      <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" />
      <path d="M16 9.500l5 5M21 9.500l-5 5" />
    </>,
  ),
  sun: svg(
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" />
    </>,
  ),
  moon: svg(<path d="M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z" />),
  look: svg(
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>,
  ),
}

export function Piece({ color, type }: { color: Color; type: string }) {
  const Render = defaultPieces[color + type.toUpperCase()]
  return <Render svgStyle={{ width: '100%', height: '100%', display: 'block' }} />
}
