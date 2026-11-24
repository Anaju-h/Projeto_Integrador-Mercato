/**
 * Tokens da identidade visual v2 do Comércio Ágil (docs/identidade-visual).
 * Leve para uso o dia todo: fundo claro e frio, superfícies brancas,
 * marinho como destaque e amarelo (mel) SOMENTE para a parte inteligente.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        fundo: '#F3F6F8',
        tinta: '#0B2530',                                   // texto principal
        apoio: { DEFAULT: '#546A76', claro: '#7A8E98' },    // textos secundários
        borda: { DEFAULT: '#E4EBEF', forte: '#D5E0E6' },
        marinho: { DEFAULT: '#0B3443', claro: '#7DD3E0', suave: '#E7EEF1' },
        petroleo: { DEFAULT: '#0E7490', escuro: '#0A5A70', suave: '#E5F3F6' },
        mel: { DEFAULT: '#F5C518', suave: '#FFF8DC', texto: '#7A5600', borda: '#F1E3A6', icone: '#A07400' },
        sucesso: { DEFAULT: '#157A3F', suave: '#E8F5EE' },
        aviso: { DEFAULT: '#9A4B00', suave: '#FEF2E2' },
        erro: { DEFAULT: '#B42318', suave: '#FDEEEC' },
      },
      fontFamily: {
        titulo: ['Poppins', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: { DEFAULT: '12px', card: '18px', menu: '22px' },
      boxShadow: {
        suave: '0 1px 2px rgba(11,37,48,.04), 0 6px 20px rgba(11,37,48,.04)',
        elevada: '0 2px 4px rgba(11,37,48,.05), 0 16px 36px rgba(11,37,48,.08)',
        botao: '0 4px 12px rgba(11,52,67,.16)',
      },
      keyframes: {
        surgir: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { surgir: 'surgir .35s ease-out both' },
    },
  },
  plugins: [],
};
