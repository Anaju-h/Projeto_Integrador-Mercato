import { PackageX, ShoppingBasket, TrendingUp, Trophy } from 'lucide-react';

/** Tipos de alerta gerados pelo back-end (tabela `alerta`). Prioridade: 1 = mais urgente. */
export const TIPOS_ALERTA = {
  RISCO_RUPTURA: { rotulo: 'Risco de ruptura', curto: 'Ruptura', icone: PackageX, prioridade: 1 },
  REPOSICAO: { rotulo: 'Reposição', curto: 'Reposição', icone: ShoppingBasket, prioridade: 2 },
  DESPESA_FORA_PADRAO: { rotulo: 'Despesa fora do padrão', curto: 'Despesa', icone: TrendingUp, prioridade: 2 },
  CURVA_ABC: { rotulo: 'Curva ABC', curto: 'Curva ABC', icone: Trophy, prioridade: 3 },
};

export const tipoAlerta = (tipo) => TIPOS_ALERTA[tipo] || { rotulo: tipo, curto: tipo, icone: TrendingUp, prioridade: 9 };

/**
 * Ordem estável: prioridade do tipo, depois os mais recentes, depois o id.
 * Não depende de "novo"/"visto": abrir um alerta não muda a posição dele na lista.
 */
export const ordenarAlertas = (lista) => [...lista].sort((a, b) => (
  tipoAlerta(a.tipo).prioridade - tipoAlerta(b.tipo).prioridade
  || String(b.criadoEm).localeCompare(String(a.criadoEm))
  || a.id - b.id
));

/** Para onde o alerta leva (o item que o originou). */
export function destinoDoAlerta(a) {
  if (a.referenciaTipo === 'PRODUTO') return { para: `/produtos${a.referenciaNome ? `?busca=${encodeURIComponent(a.referenciaNome)}` : ''}`, rotulo: 'Ver produto' };
  if (a.referenciaTipo === 'DESPESA') return { para: '/despesas', rotulo: 'Ver despesas' };
  if (a.tipo === 'CURVA_ABC') return { para: '/relatorios?relatorio=abc', rotulo: 'Ver curva ABC' };
  return null;
}
