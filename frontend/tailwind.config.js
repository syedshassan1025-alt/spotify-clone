/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#000000',
        surface: {
          DEFAULT: '#121212',
          elevated: '#181818',
          hover: '#242424',
          active: '#2e2e2e',
        },
        spotify: {
          green: '#1db954',
          'green-bright': '#1ed760',
        },
        ink: {
          primary: '#ffffff',
          secondary: '#b3b3b3',
          muted: '#727272',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
