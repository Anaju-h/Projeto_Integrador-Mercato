import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

// A API exige uma sessão autenticada para acessar as rotas protegidas.
export const AUTENTICACAO_ATIVA = true;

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
