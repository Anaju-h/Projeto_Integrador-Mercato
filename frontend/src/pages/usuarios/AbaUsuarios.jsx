import { useMemo, useState } from 'react';
import {
  KeyRound, Pencil, Plus, RotateCcw, Search, ShieldCheck, UserCheck, UserX, Users,
} from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import CampoBusca from '../../components/ui/CampoBusca.jsx';
import Chips from '../../components/ui/Chips.jsx';
import Confirmacao from '../../components/ui/Confirmacao.jsx';
import EstadoVazio from '../../components/ui/EstadoVazio.jsx';
import Kpi from '../../components/ui/Kpi.jsx';
import MenuAcoes from '../../components/ui/MenuAcoes.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useAviso } from '../../contexts/AvisoContext.jsx';
import { useApi } from '../../hooks.js';
import { api } from '../../services/api.js';
import { formatarDataHoraCurta, formatarNumero } from '../../utils/formatadores.js';
import { contem, semAcento } from '../../utils/texto.js';
import FormularioUsuario, { RedefinirSenha } from './FormularioUsuario.jsx';
import { PERFIS } from './perfis.js';

const FILTROS = [
  { valor: 'ATIVOS', rotulo: 'Ativos' },
  { valor: 'INATIVOS', rotulo: 'Inativos' },
  { valor: '', rotulo: 'Todos' },
];

const iniciais = (nome) => nome.split(' ').filter((p) => p.length > 2).map((p) => p[0]).slice(0, 2).join('').toUpperCase() || nome[0]?.toUpperCase();

export default function AbaUsuarios() {
  const { usuario: eu } = useAuth();
  const avisar = useAviso();
  const usuarios = useApi('/usuarios');
  const [filtro, setFiltro] = useState('ATIVOS');
  const [busca, setBusca] = useState('');
  const [formulario, setFormulario] = useState({ aberto: false, usuario: null });
  const [senhaDe, setSenhaDe] = useState(null);
  const [alterar, setAlterar] = useState(null); // { usuario, acao: 'inativar' | 'reativar' }
  const [ocupado, setOcupado] = useState(false);

  const lista = useMemo(() => usuarios.dados || [], [usuarios.dados]);
  const ativos = lista.filter((u) => u.ativo);
  const adminsAtivos = ativos.filter((u) => u.perfil === 'ADMINISTRADOR').length;

  const filtrados = useMemo(() => {
    const termo = semAcento(busca.trim());
    return lista
      .filter((u) => (filtro === 'ATIVOS' ? u.ativo : filtro === 'INATIVOS' ? !u.ativo : true) && contem(termo, u.nome, u.email))
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }, [lista, filtro, busca]);

  // Compara pelo e-mail (único): enquanto o login está desligado, o id do usuário provisório não é do banco.
  const ehEu = (u) => Boolean(eu?.email) && u.email?.toLowerCase() === eu.email.toLowerCase();

  const confirmar = async () => {
    const { usuario: u, acao } = alterar;
    setOcupado(true);
    try {
      await api.patch(`/usuarios/${u.id}/${acao}`);
      avisar(acao === 'inativar' ? 'Usuário inativado' : 'Usuário reativado', { detalhe: u.nome });
      setAlterar(null);
      usuarios.recarregar();
    } catch (e) {
      avisar(e.message, { tom: 'erro' });
    } finally {
      setOcupado(false);
    }
  };

  /** Motivo pelo qual não pode inativar (ou vazio se pode). */
  const bloqueioInativar = (u) => {
    if (ehEu(u)) return 'Você não pode inativar o seu próprio acesso.';
    if (u.perfil === 'ADMINISTRADOR' && adminsAtivos <= 1) return 'É preciso ter pelo menos um administrador ativo.';
    return '';
  };

  const novo = () => setFormulario({ aberto: true, usuario: null });
  const d = usuarios.dados;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Kpi rotulo="Usuários ativos" valor={d ? ativos.length : '—'} formatar={formatarNumero} icone={Users} detalhe="Podem entrar no sistema" />
        <Kpi rotulo="Administradores" valor={d ? adminsAtivos : '—'} formatar={formatarNumero} icone={ShieldCheck} tom="cobre" detalhe="Acesso total" />
        <Kpi rotulo="Operadores" valor={d ? ativos.length - adminsAtivos : '—'} formatar={formatarNumero} icone={UserCheck} detalhe="Caixa e atendimento" />
      </div>

      <section className="card p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-borda px-5 py-4">
          <Chips rotulo="Situação" valor={filtro} onChange={setFiltro} opcoes={FILTROS} />
          <CampoBusca id="busca-usuario" valor={busca} onChange={setBusca} placeholder="Buscar por nome ou e-mail" className="w-full sm:w-64" />
          <button type="button" className="btn-acao ml-auto" onClick={novo}><Plus size={16} />Novo usuário</button>
        </div>

        {usuarios.erro && !d && <EstadoVazio erro={usuarios.erro} onTentarNovamente={usuarios.recarregar} />}
        {usuarios.carregando && !d && (
          <div className="flex flex-col gap-2 p-5">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-[10px] bg-fundo" />)}</div>
        )}
        {d && filtrados.length === 0 && (
          busca || filtro === 'INATIVOS'
            ? <EstadoVazio icone={Search} titulo="Nada encontrado" descricao={filtro === 'INATIVOS' && !busca ? 'Nenhum usuário inativo.' : 'Nenhum usuário com essa busca.'} />
            : (
              <EstadoVazio icone={Users} titulo="Nenhum usuário cadastrado" descricao="Crie um acesso para cada pessoa que trabalha no empório, com o perfil certo para a função.">
                <button type="button" className="btn-acao" onClick={novo}><Plus size={16} />Criar o primeiro</button>
              </EstadoVazio>
            )
        )}

        {filtrados.length > 0 && (
          <div className="overflow-x-auto">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Usuário</th>
                  <th>Perfil</th>
                  <th>Situação</th>
                  <th>Último acesso</th>
                  <th className="w-12"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((u) => {
                  const p = PERFIS[u.perfil] || { rotulo: u.perfil, tom: 'neutro' };
                  return (
                    <tr key={u.id} className={u.ativo ? '' : 'opacity-60'}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className={`flex h-9 w-9 flex-none items-center justify-center rounded-[10px] text-xs font-bold ${u.perfil === 'ADMINISTRADOR' ? 'bg-vinho text-white' : 'bg-garrafa-suave text-garrafa'}`} aria-hidden="true">{iniciais(u.nome)}</span>
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 font-semibold">{u.nome}{ehEu(u) && <Badge pequeno>VOCÊ</Badge>}</p>
                            <p className="text-xs text-apoio-claro">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td><Badge tom={p.tom}>{p.rotulo}</Badge></td>
                      <td>{u.ativo ? <Badge tom="sucesso">Ativo</Badge> : <Badge>Inativo</Badge>}</td>
                      <td className="text-apoio">{u.ultimoAcesso ? formatarDataHoraCurta(u.ultimoAcesso) : 'Nunca acessou'}</td>
                      <td className="text-right">
                        <MenuAcoes rotulo={`Ações de ${u.nome}`} acoes={[
                          u.ativo && { rotulo: 'Editar', icone: Pencil, onClick: () => setFormulario({ aberto: true, usuario: u }) },
                          u.ativo && { rotulo: 'Redefinir senha', icone: KeyRound, onClick: () => setSenhaDe(u) },
                          u.ativo && !bloqueioInativar(u) && { rotulo: 'Inativar', icone: UserX, perigo: true, onClick: () => setAlterar({ usuario: u, acao: 'inativar' }) },
                          !u.ativo && { rotulo: 'Reativar', icone: RotateCcw, onClick: () => setAlterar({ usuario: u, acao: 'reativar' }) },
                        ]} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <FormularioUsuario
        aberto={formulario.aberto}
        usuario={formulario.usuario}
        ehVoceMesmo={Boolean(formulario.usuario && ehEu(formulario.usuario))}
        onFechar={() => setFormulario((f) => ({ ...f, aberto: false }))}
        onSalvo={() => { setFormulario((f) => ({ ...f, aberto: false })); usuarios.recarregar(); }}
      />
      <RedefinirSenha usuario={senhaDe} onFechar={() => setSenhaDe(null)} />
      <Confirmacao
        aberta={Boolean(alterar)}
        titulo={alterar?.acao === 'inativar' ? `Inativar ${alterar?.usuario.nome}?` : `Reativar ${alterar?.usuario.nome}?`}
        descricao={alterar?.acao === 'inativar'
          ? 'A pessoa não consegue mais entrar no sistema. As vendas e movimentações que ela registrou continuam no histórico.'
          : 'A pessoa volta a entrar com a mesma senha de antes. Se precisar, redefina a senha depois.'}
        rotuloConfirmar={alterar?.acao === 'inativar' ? 'Inativar usuário' : 'Reativar usuário'}
        perigo={alterar?.acao === 'inativar'}
        ocupado={ocupado}
        onCancelar={() => setAlterar(null)}
        onConfirmar={confirmar}
      />
    </>
  );
}
