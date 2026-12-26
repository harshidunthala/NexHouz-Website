// STRICT THREE-COLOUR SYSTEM: white, black, red. The default Tailwind palette is intentionally removed,
// so a stray class such as `violet-500` or `gray-200` produces no colour at all.
const WHITE = '#FFFFFF', BLACK = '#000000', RED = '#D71920'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: WHITE,
      black: BLACK,
      red: RED,
    },
    ringColor: { DEFAULT: RED },
    extend: { fontFamily: { sans: ['Roboto', 'system-ui', 'sans-serif'] } },
  },
  plugins: [],
}
