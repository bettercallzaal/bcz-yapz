import localFont from 'next/font/local'

// Plus Jakarta Sans for the page, Rajdhani for the lettering on the show picture. Both SIL OFL.
export const jakarta = localFont({
  src: './jakarta.woff2',
  weight: '200 800',
  display: 'swap',
  variable: '--font-jakarta',
})

export const plate = localFont({
  src: './rajdhani.woff2',
  weight: '700',
  display: 'swap',
  variable: '--font-plate',
})
