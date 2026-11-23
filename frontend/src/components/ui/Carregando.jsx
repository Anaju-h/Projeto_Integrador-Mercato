export default function Carregando({ texto = 'Carregando…' }) {
  return <p className="py-10 text-center text-apoio" role="status">{texto}</p>;
}
