/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkNavy: '#0a192f',
        charcoal: '#112240',
        lightCharcoal: '#233554',
        accent: '#64ffda',
        textMain: '#ccd6f6',
        textMuted: '#8892b0',
      }
    },
  },
  plugins: [],
}
