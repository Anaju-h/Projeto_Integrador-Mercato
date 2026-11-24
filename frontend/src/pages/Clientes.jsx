import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HandCoins, Pencil, Plus, Search, ShieldCheck, Trash2, UserRound, Users,
} from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import CampoBusca from '../components/ui/CampoBusca.jsx';
import Chips from '../components/ui/Chips.jsx';
import Confirmacao from '../components/ui/Confirmacao.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import Kpi from '../components/ui/Kpi.jsx';
import MenuAcoes from '../components/ui/MenuAcoes.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useAviso } from '../contexts/AvisoContext.jsx';
import { useApi } from '../hooks.js';
import { api } from '../services/api.js';
import {
  formatarData, formatarMoeda, formatarMoedaInteira, formatarNumero, mascaraTelefone,
} from '../utils/formatadores.js';
import { contem, semAcento } from '../utils/texto.js';
import FormularioCliente from './clientes/FormularioCliente.jsx';

const FILTROS = [
  { valor: '', rotulo: 'Todos' },
  { valor: 'FIADO', rotulo: 'Com fiado' },
  { valor: 'CONTATO', rotulo: 'Aceitam contato' },
];

/** Iniciais para o avatar ("Maria da Silva" → "MS"). */
const iniciais = (nome) => nome.split(' ').filter((p) => p.length > 2).map((p) => p[0]).slice(0, 2).join('').toUpperCase() || nome[0]?.toUpperCase();

/** Telefone vem completo (só dígitos) para o administrador e já mascarado pela API para o operador. */
const exibirTelefone = (t) => (!t ? '—' : /^\d+$/.test(t) ? mascaraTelefone(t) : t);

export default function Clientes() {
  const { ehAdmin } = useAuth();
  const avisar = useAviso();
  const clientes = useApi('/clientes');
  const [filtro, setFiltro] = useState('');
  const [busca, setBusca] = useState('');
  const [formulario, setFormulario] = useState({ aberto: false, cliente: null });
  const [inativar, setInativar] = useState(null);
  const [inativando, setInativando] = useState(false);

  const lista = useMemo(() => clientes.dados || [], [clientes.dados]);

  const resumo = useMemo(() => ({
    total: lista.length,
    contato: lista.filter((c) => c.consentimento).length,
    comFiado: lista.filter((c) => Number(c.valorAReceber) > 0).length,
    aReceber: lista.reduce((s, c) => s + Number(c.valorAReceber || 0), 0),
  }), [lista]);

  const filtrados = useMemo(() => {
    const termo = semAcento(busca.trim());
    return lista.filter((c) => (filtro !== 'FIADO' || Number(c.valorAReceber) > 0)
      && (filtro !== 'CONTATO' || c.consentimento)
      && contem(termo, c.nome, c.email, c.telefone));
  }, [lista, filtro, busca]);

  const confirmarInativar = async () => {
    setInativando(true);
    try {
      await api.patch(`/clientes/${inativar.id}/inativar`);
      avisar('Cliente inativado', { detalhe: inativar.nome });
      setInativar(null);
      clientes.recarregar();
    } catch (e) {
      avisar(e.message, { tom: 'erro' });
    } finally {
      setInativando(false);
    }
  };

  const novo = () => setFormulario({ aberto: true, cliente: null });
  const d = clientes.dados;

  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina eyebrow="Cadastros" titulo="Clientes" subtitulo="Quem compra no empório, fiado em aberto e quem aceita receber novidades.">
        <button type="button" className="btn-acao" onClick={novo}><Plus size={16} />Novo cliente</button>
      </CabecalhoPagina>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi rotulo="Clientes ativos" valor={d ? resumo.total : '—'} formatar={formatarNumero} icone={Users} />
        <Kpi rotulo="Aceitam contato" valor={d ? resumo.contato : '—'} formatar={formatarNumero} icone={ShieldCheck}
          detalhe={d && resumo.total ? `${Math.round((resumo.contato / resumo.total) * 100)}% da base (LGPD)` : 'Consentimento LGPD'} />
        <Kpi rotulo="Com fiado em aberto" valor={d ? resumo.comFiado : '—'} formatar={formatarNumero} icone={UserRound} tom="aviso" detalhe="Vendas a receber" />
        <Kpi rotulo="Total a receber" valor={d ? resumo.aReceber : '—'} formatar={formatarMoedaInteira} icone={HandCoins} tom="cobre" detalhe="Soma do fiado" para="/vendas" />
      </div>

      <section className="card p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-borda px-5 py-4">
          <Chips rotulo="Filtrar clientes" valor={filtro} onChange={setFiltro} opcoes={FILTROS} />
          <CampoBusca id="busca-cliente" valor={busca} onChange={setBusca} placeholder="Buscar por nome, telefone ou e-mail" />
        </div>

        {clientes.erro && !d && <EstadoVazio erro={clientes.erro} onTentarNovamente={clientes.recarregar} />}
        {clientes.carregando && !d && (
          <div className="flex flex-col gap-2 p-5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-12 animate-pulse rounded-[10px] bg-fundo" />)}</div>
        )}
        {d && lista.length === 0 && (
          <EstadoVazio icone={Users} titulo="Nenhum cliente cadastrado" descricao="Cadastre os clientes frequentes para vender fiado e acompanhar o que cada um compra.">
            <button type="button" className="btn-acao" onClick={novo}><Plus size={16} />Cadastrar o primeiro</button>
          </EstadoVazio>
        )}
        {d && lista.length > 0 && filtrados.length === 0 && (
          <EstadoVazio icone={Search} titulo="Nada encontrado" descricao="Nenhum cliente com esses filtros.">
            <button type="button" className="btn-contorno" onClick={() => { setFiltro(''); setBusca(''); }}>Limpar filtros</button>
          </EstadoVazio>
        )}

        {filtrados.length > 0 && (
          <div className="overflow-x-auto">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Telefone</th>
                  <th className="text-right">Comprou</th>
                  <th>Última compra</th>
                  <th className="text-right">A receber</th>
                  <th>Contato</th>
                  <th className="w-12"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-garrafa-suave text-xs font-bold text-garrafa" aria-hidden="true">{iniciais(c.nome)}</span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{c.nome}</p>
                          <p className="truncate text-xs text-apoio-claro">{c.email || 'Sem e-mail'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap text-apoio">{exibirTelefone(c.telefone)}</td>
                    <td className="numero text-right">{c.totalComprado != null ? formatarMoeda(c.totalComprado) : '—'}</td>
                    <td className="whitespace-nowrap text-apoio">{c.ultimaCompra ? formatarData(c.ultimaCompra) : 'Nunca comprou'}</td>
                    <td className="text-right">
                      {Number(c.valorAReceber) > 0
                        ? <Link to={`/vendas?status=A_RECEBER&busca=${encodeURIComponent(c.nome)}`} className="numero text-aviso hover:underline">{formatarMoeda(c.valorAReceber)}</Link>
                        : <span className="text-apoio-claro">—</span>}
                    </td>
                    <td>{c.consentimento ? <Badge tom="sucesso">Aceita</Badge> : <Badge>Não autorizou</Badge>}</td>
                    <td className="text-right">
                      <MenuAcoes rotulo={`Ações de ${c.nome}`} acoes={[
                        { rotulo: 'Editar', icone: Pencil, onClick: () => setFormulario({ aberto: true, cliente: c }) },
                        ehAdmin && { rotulo: 'Inativar', icone: Trash2, perigo: true, onClick: () => setInativar(c) },
                      ]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-borda px-5 py-3 text-xs text-apoio">
              {filtro || busca ? `${filtrados.length} de ${lista.length} cliente(s)` : `${lista.length} cliente(s)`}
            </p>
          </div>
        )}
      </section>

      <FormularioCliente
        aberto={formulario.aberto}
        cliente={formulario.cliente}
        onFechar={() => setFormulario((f) => ({ ...f, aberto: false }))}
        onSalvo={() => { setFormulario((f) => ({ ...f, aberto: false })); clientes.recarregar(); }}
      />
      <Confirmacao
        aberta={Boolean(inativar)}
        titulo={`Inativar ${inativar?.nome}?`}
        descricao={Number(inativar?.valorAReceber) > 0
          ? `Atenção: este cliente ainda deve ${formatarMoeda(inativar.valorAReceber)}. Ele sai da lista, mas as vendas continuam no histórico.`
          : 'O cliente sai da lista e das novas vendas. As compras antigas continuam no histórico.'}
        rotuloConfirmar="Inativar cliente"
        perigo
        ocupado={inativando}
        onCancelar={() => setInativar(null)}
        onConfirmar={confirmarInativar}
      />
    </div>
  );
}
