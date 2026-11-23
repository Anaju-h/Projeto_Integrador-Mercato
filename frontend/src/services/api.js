/**
 * Cliente HTTP da API. O token JWT fica em cookie HttpOnly definido pelo servidor:
 * o front NUNCA lê nem guarda o token (DS-059: sem localStorage/sessionStorage).
 *
 * Em desenvolvimento, as chamadas são respondidas por
 * src/mocks/servidor.js, para desenvolver as telas antes de o back-end existir.
 */
import { responderMock } from '../mocks/servidor.js';

const BASE = '/api';
// Em desenvolvimento (yarn dev) usa dados de exemplo; para usar a API real: VITE_USAR_MOCK=false
export const USAR_MOCK = import.meta.env.DEV && import.meta.env.VITE_USAR_MOCK !== 'false';

export class ErroApi extends Error {
  constructor(status, corpo) {
    super(corpo?.mensagem || 'Não foi possível concluir a operação.');
    this.status = status;
    this.campos = corpo?.campos || {};
  }
}

async function requisitar(metodo, caminho, corpo) {
  if (USAR_MOCK) {
    const { status, dados } = await responderMock(metodo, caminho, corpo);
    if (status >= 400) throw new ErroApi(status, dados);
    return dados;
  }
  const resp = await fetch(BASE + caminho, {
    method: metodo,
    credentials: 'same-origin',
    headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  if (resp.status === 204) return null;
  const dados = await resp.json().catch(() => null);
  if (!resp.ok) throw new ErroApi(resp.status, dados);
  return dados;
}

export const api = {
  get: (c) => requisitar('GET', c),
  post: (c, corpo) => requisitar('POST', c, corpo),
  put: (c, corpo) => requisitar('PUT', c, corpo),
  patch: (c, corpo) => requisitar('PATCH', c, corpo),
};
