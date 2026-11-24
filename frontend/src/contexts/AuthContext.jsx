import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

/**
 * AUTENTICAÇÃO DESLIGADA POR ENQUANTO.
 * Enquanto o back-end não tiver o login pronto, o sistema entra direto com o
 * usuário provisório abaixo (perfil ADMINISTRADOR, vê todas as telas).
 *
 * Para ligar: AUTENTICACAO_ATIVA = true. A tela de login, o /auth/me e o
 * logout já estão implementados e passam a funcionar sem outras mudanças.
 */
export const AUTENTICACAO_ATIVA = false;

const USUARIO_PROVISORIO = {
  id: 1,
  nome: 'Ana Júlia Nunes Souza',
  email: 'ana@comercioagil.com.br',
  perfil: 'ADMINISTRADOR',
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(AUTENTICACAO_ATIVA ? null : USUARIO_PROVISORIO);
  const [carregando, setCarregando] = useState(AUTENTICACAO_ATIVA);

  useEffect(() => {
    if (!AUTENTICACAO_ATIVA) return;
    api.get('/auth/me').then(setUsuario).catch(() => setUsuario(null)).finally(() => setCarregando(false));
  }, []);

  const entrar = async (email, senha) => setUsuario(await api.post('/auth/login', { email, senha }));
  const sair = async () => { await api.post('/auth/logout'); setUsuario(null); };
  const ehAdmin = usuario?.perfil === 'ADMINISTRADOR';

  return (
    <AuthContext.Provider value={{ usuario, carregando, entrar, sair, ehAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
