import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import Confirmacao from '../../components/ui/Confirmacao.jsx';
import Gaveta from '../../components/ui/Gaveta.jsx';
import MensagemErro from '../../components/ui/MensagemErro.jsx';
import { useAviso } from '../../contexts/AvisoContext.jsx';
import { api } from '../../services/api.js';

/** Cadastro de categorias: criar, renomear e inativar (GET/POST/PUT /categorias, PATCH /categorias/{id}/inativar). */
export default function GerenciarCategorias({ aberto, categorias, contagem, onFechar, onAlterado }) {
  const avisar = useAviso();
  const [nova, setNova] = useState('');
  const [editando, setEditando] = useState(null);
  const [nomeEditado, setNomeEditado] = useState('');
  const [inativar, setInativar] = useState(null);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const executar = async (acao, mensagem) => {
    setOcupado(true);
    setErro('');
    try {
      await acao();
      avisar(mensagem);
      onAlterado();
      return true;
    } catch (e) {
      setErro(e.message);
      return false;
    } finally {
      setOcupado(false);
    }
  };

  const criar = async (e) => {
    e.preventDefault();
    if (!nova.trim()) { setErro('Digite o nome da categoria.'); return; }
    if (await executar(() => api.post('/categorias', { nome: nova.trim() }), 'Categoria criada')) setNova('');
  };

  const renomear = async (c) => {
    if (!nomeEditado.trim()) { setErro('O nome não pode ficar vazio.'); return; }
    if (await executar(() => api.put(`/categorias/${c.id}`, { nome: nomeEditado.trim() }), 'Categoria renomeada')) setEditando(null);
  };

  return (
    <Gaveta aberta={aberto} onFechar={onFechar} titulo="Categorias" subtitulo="Organizam os produtos nos filtros e relatórios">
      <form onSubmit={criar} className="mb-4 flex gap-2">
        <label htmlFor="nova-categoria" className="sr-only">Nova categoria</label>
        <input id="nova-categoria" className="campo" placeholder="Nova categoria (ex.: Vinhos)" value={nova} onChange={(e) => setNova(e.target.value)} maxLength={60} />
        <button type="submit" className="btn flex-none" disabled={ocupado}><Plus size={16} />Criar</button>
      </form>
      <MensagemErro>{erro}</MensagemErro>
      {categorias.length === 0 && <p className="py-8 text-center text-sm text-apoio">Nenhuma categoria cadastrada.</p>}
      <ul className="mt-2 divide-y divide-borda">
        {categorias.map((c) => (
          <li key={c.id} className="flex items-center gap-2 py-2.5">
            {editando === c.id ? (
              <>
                <label htmlFor={`cat-${c.id}`} className="sr-only">Novo nome</label>
                <input id={`cat-${c.id}`} className="campo h-9" value={nomeEditado} onChange={(e) => setNomeEditado(e.target.value)} maxLength={60}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); renomear(c); } if (e.key === 'Escape') { e.stopPropagation(); setEditando(null); } }} />
                <button type="button" onClick={() => renomear(c)} aria-label="Salvar nome" className="rounded-lg p-2 text-sucesso hover:bg-sucesso-suave" disabled={ocupado}><Check size={16} /></button>
                <button type="button" onClick={() => setEditando(null)} aria-label="Cancelar edição" className="rounded-lg p-2 text-apoio hover:bg-fundo"><X size={16} /></button>
              </>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{c.nome}</p>
                  <p className="text-xs text-apoio-claro">{contagem[c.id] || 0} produto(s)</p>
                </div>
                <button type="button" onClick={() => { setEditando(c.id); setNomeEditado(c.nome); setErro(''); }} aria-label={`Renomear ${c.nome}`} title="Renomear" className="rounded-lg p-2 text-apoio hover:bg-fundo hover:text-tinta"><Pencil size={15} /></button>
                <button type="button" onClick={() => setInativar(c)} aria-label={`Inativar ${c.nome}`} title="Inativar" className="rounded-lg p-2 text-apoio hover:bg-erro-suave hover:text-erro"><Trash2 size={15} /></button>
              </>
            )}
          </li>
        ))}
      </ul>
      <Confirmacao
        aberta={Boolean(inativar)}
        titulo={`Inativar "${inativar?.nome}"?`}
        descricao="Ela deixa de aparecer nos cadastros e filtros. O histórico de vendas continua preservado."
        rotuloConfirmar="Inativar categoria"
        perigo
        ocupado={ocupado}
        onCancelar={() => setInativar(null)}
        onConfirmar={async () => { if (await executar(() => api.patch(`/categorias/${inativar.id}/inativar`), 'Categoria inativada')) setInativar(null); }}
      />
    </Gaveta>
  );
}
