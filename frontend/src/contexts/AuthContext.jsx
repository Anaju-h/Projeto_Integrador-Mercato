import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);

/** Sessão do usuário. O estado vem de /auth/me (o cookie é enviado automaticamente). */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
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
