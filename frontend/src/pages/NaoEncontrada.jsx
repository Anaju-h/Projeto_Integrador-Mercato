import { Link } from 'react-router-dom';

export default function NaoEncontrada() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="titulo-pagina">Página não encontrada</h1>
      <p className="text-apoio">O endereço pode ter mudado ou não existe.</p>
      <Link to="/" className="btn">Voltar ao início</Link>
    </main>
  );
}
