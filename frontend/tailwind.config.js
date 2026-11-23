/** Tokens da identidade visual do Comércio Ágil (ver docs/identidade-visual). */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        marinho: { DEFAULT: '#083344', claro: '#155E75' },   // base: menu, títulos, cabeçalhos
        petroleo: { DEFAULT: '#0E7490', claro: '#22B8CF' },  // ações: botões e links
        mel: { DEFAULT: '#FACC15', forte: '#A16207', fundo: '#FFFDF2' }, // SOMENTE alertas inteligentes
        apoio: '#475569',
        borda: '#DCE4EA',
        fundo: { DEFAULT: '#F4F7F9', suave: '#ECFEFF' },
        sucesso: '#15803D',
        erro: '#B91C1C',
      },
      fontFamily: {
        titulo: ['Poppins', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: { DEFAULT: '10px', card: '14px' },
    },
  },
  plugins: [],
};
