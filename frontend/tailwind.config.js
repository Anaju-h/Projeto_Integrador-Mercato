/**
 * Tokens da identidade visual do Mercato (empório & mercearia) (docs/identidade-visual).
 * Gourmet na marca, leve no sistema: fundo creme, cards brancos,
 * verde-garrafa como cor principal, cobre nas ações, VINHO só em detalhes
 * e mel EXCLUSIVO da parte inteligente (alertas e recomendações).
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        fundo: '#F8F6F1',
        tinta: '#1C2B27',                                   // texto principal
        apoio: { DEFAULT: '#586761', claro: '#7B8882' },    // textos secundários
        borda: { DEFAULT: '#E6E2D8', forte: '#D6D0C2' },
        garrafa: { DEFAULT: '#1F3D36', escuro: '#173029', claro: '#9EC2B6', suave: '#E5ECE9' }, // principal
        cobre: { DEFAULT: '#9C5F2C', escuro: '#834E22', suave: '#F6EADF' },                     // ações e foco
        vinho: { DEFAULT: '#4A1823', claro: '#E3B7C0', suave: '#F3E7E9' },                      // só detalhes
        mel: { DEFAULT: '#D9A632', suave: '#FBF3DA', texto: '#6E520E', borda: '#ECD8A2', icone: '#8E6A12' },
        sucesso: { DEFAULT: '#1E6B39', suave: '#E7F3EA' },
        aviso: { DEFAULT: '#8F4A00', suave: '#FCEFDD' },
        erro: { DEFAULT: '#A32A1C', suave: '#FBEAE7' },
      },
      fontFamily: {
        titulo: ['Lora', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: { DEFAULT: '12px', card: '18px', menu: '22px' },
      boxShadow: {
        suave: '0 1px 2px rgba(40,30,20,.03), 0 6px 20px rgba(40,30,20,.04)',
        elevada: '0 2px 4px rgba(40,30,20,.05), 0 16px 36px rgba(40,30,20,.08)',
        botao: '0 4px 12px rgba(31,61,54,.18)',
      },
      keyframes: {
        surgir: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { surgir: 'surgir .35s ease-out both' },
    },
  },
  plugins: [],
};
