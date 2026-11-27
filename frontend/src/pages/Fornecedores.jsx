import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Mail, Package, Pencil, Phone, Plus, Receipt, Search, Trash2, Truck,
} from 'lucide-react';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import CampoBusca from '../components/ui/CampoBusca.jsx';
import Confirmacao from '../components/ui/Confirmacao.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import Kpi from '../components/ui/Kpi.jsx';
import MenuAcoes from '../components/ui/MenuAcoes.jsx';
import { useAviso } from '../contexts/AvisoContext.jsx';
import { useApi } from '../hooks.js';
import { api } from '../services/api.js';
import {
  formatarMoeda, formatarMoedaInteira, formatarNumero, mascaraCnpj, mascaraTelefone, somenteDigitos,
} from '../utils/formatadores.js';
import { contem, semAcento } from '../utils/texto.js';
import FormularioFornecedor from './fornecedores/FormularioFornecedor.jsx';

export default function Fornecedores() {
  const avisar = useAviso();
  const fornecedores = useApi('/fornecedores');
  const [params] = useSearchParams();
  const buscaUrl = params.get('busca');
  const [busca, setBusca] = useState(() => buscaUrl || '');
  useEffect(() => { if (buscaUrl != null) setBusca(buscaUrl); }, [buscaUrl]);
  const [formulario, setFormulario] = useState({ aberto: false, fornecedor: null });
  const [inativar, setInativar] = useState(null);
  const [inativando, setInativando] = useState(false);

  const lista = useMemo(() => fornecedores.dados || [], [fornecedores.dados]);
  const resumo = useMemo(() => ({
    total: lista.length,
    produtos: lista.reduce((s, f) => s + Number(f.quantidadeProdutos || 0), 0),
    compras: lista.reduce((s, f) => s + Number(f.comprasNoMes || 0), 0),
  }), [lista]);

  const filtrados = useMemo(() => {
    const termo = semAcento(busca.trim());
    const digitos = somenteDigitos(busca);
    return lista.filter((f) => contem(termo, f.razaoSocial, f.contato, f.email) || (digitos.length >= 3 && String(f.cnpj).includes(digitos)));
  }, [lista, busca]);

  const confirmarInativar = async () => {
    setInativando(true);
    try {
      await api.patch(`/fornecedores/${inativar.id}/inativar`);
      avisar('Fornecedor inativado', { detalhe: inativar.razaoSocial });
      setInativar(null);
      fornecedores.recarregar();
    } catch (e) {
      avisar(e.message, { tom: 'erro' });
    } finally {
      setInativando(false);
    }
  };

  const novo = () => setFormulario({ aberto: true, fornecedor: null });
  const d = fornecedores.dados;

  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina eyebrow="Cadastros" titulo="Fornecedores" subtitulo="Laticínios, vinícolas, padarias: quem abastece as prateleiras.">
        <button type="button" className="btn-acao" onClick={novo}><Plus size={16} />Novo fornecedor</button>
      </CabecalhoPagina>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Kpi rotulo="Fornecedores ativos" valor={d ? resumo.total : '—'} formatar={formatarNumero} icone={Truck} detalhe="Com cadastro ativo" />
        <Kpi rotulo="Produtos vinculados" valor={d ? resumo.produtos : '—'} formatar={formatarNumero} icone={Package} detalhe="Como fornecedor principal" para="/produtos" />
        <Kpi rotulo="Gastos no mês" valor={d ? resumo.compras : '—'} formatar={formatarMoedaInteira} icone={Receipt} tom="cobre" detalhe="Fretes e materiais lançados em despesas" para="/despesas" />
      </div>

      <section className="card p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-borda px-5 py-4">
          <p className="text-[13px] font-semibold text-apoio">{d ? `${lista.length} cadastrado(s)` : ' '}</p>
          <CampoBusca id="busca-fornecedor" valor={busca} onChange={setBusca} placeholder="Buscar por nome, contato ou CNPJ" />
        </div>

        {fornecedores.erro && !d && <EstadoVazio erro={fornecedores.erro} onTentarNovamente={fornecedores.recarregar} />}
        {fornecedores.carregando && !d && (
          <div className="flex flex-col gap-2 p-5">{[0, 1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-[10px] bg-fundo" />)}</div>
        )}
        {d && lista.length === 0 && (
          <EstadoVazio icone={Truck} titulo="Nenhum fornecedor cadastrado" descricao="Cadastre os fornecedores para vincular aos produtos e às despesas de compra.">
            <button type="button" className="btn-acao" onClick={novo}><Plus size={16} />Cadastrar o primeiro</button>
          </EstadoVazio>
        )}
        {d && lista.length > 0 && filtrados.length === 0 && (
          <EstadoVazio icone={Search} titulo="Nada encontrado" descricao="Nenhum fornecedor com essa busca.">
            <button type="button" className="btn-contorno" onClick={() => setBusca('')}>Limpar busca</button>
          </EstadoVazio>
        )}

        {filtrados.length > 0 && (
          <div className="overflow-x-auto">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Fornecedor</th>
                  <th>Contato</th>
                  <th className="text-right">Produtos</th>
                  <th className="text-right">Gastos no mês</th>
                  <th className="w-12"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <p className="font-semibold">{f.razaoSocial}</p>
                      <p className="numero text-xs font-normal text-apoio-claro">{mascaraCnpj(f.cnpj)}</p>
                    </td>
                    <td>
                      <p className="text-[13.5px]">{f.contato || <span className="text-apoio-claro">Sem contato</span>}</p>
                      <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-apoio">
                        {f.telefone && <span className="inline-flex items-center gap-1"><Phone size={12} />{mascaraTelefone(f.telefone)}</span>}
                        {f.email && <a href={`mailto:${f.email}`} className="link inline-flex items-center gap-1"><Mail size={12} />{f.email}</a>}
                      </div>
                    </td>
                    <td className="numero text-right">{f.quantidadeProdutos ?? '—'}</td>
                    <td className="numero text-right">{f.comprasNoMes != null ? formatarMoeda(f.comprasNoMes) : '—'}</td>
                    <td className="text-right">
                      <MenuAcoes rotulo={`Ações de ${f.razaoSocial}`} acoes={[
                        { rotulo: 'Editar', icone: Pencil, onClick: () => setFormulario({ aberto: true, fornecedor: f }) },
                        { rotulo: 'Inativar', icone: Trash2, perigo: true, onClick: () => setInativar(f) },
                      ]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <FormularioFornecedor
        aberto={formulario.aberto}
        fornecedor={formulario.fornecedor}
        onFechar={() => setFormulario((f) => ({ ...f, aberto: false }))}
        onSalvo={() => { setFormulario((f) => ({ ...f, aberto: false })); fornecedores.recarregar(); }}
      />
      <Confirmacao
        aberta={Boolean(inativar)}
        titulo={`Inativar ${inativar?.razaoSocial}?`}
        descricao={Number(inativar?.quantidadeProdutos) > 0
          ? `${inativar.quantidadeProdutos} produto(s) têm este fornecedor como principal e ficarão sem fornecedor. Despesas antigas continuam no histórico.`
          : 'Ele deixa de aparecer nos cadastros. Despesas antigas continuam no histórico.'}
        rotuloConfirmar="Inativar fornecedor"
        perigo
        ocupado={inativando}
        onCancelar={() => setInativar(null)}
        onConfirmar={confirmarInativar}
      />
    </div>
  );
}
