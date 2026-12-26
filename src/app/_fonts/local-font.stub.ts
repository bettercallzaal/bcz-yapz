// next/font only works inside the Next compiler, so tests get plain names instead.
export default function localFont({ variable }: { variable?: string }) {
  return { className: 'font', variable: variable ?? '', style: { fontFamily: 'sans-serif' } }
}
