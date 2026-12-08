import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

const AuthContext = createContext(null);

async function adaptarSesion(authSession) {
  if (!authSession?.user) return null;
  const { data: perfil } = await supabase.from('perfiles')
    .select('nombre,rol').eq('id', authSession.user.id).maybeSingle();
  return {
    token: authSession.access_token,
    usuario: {
      id: authSession.user.id,
      correo: authSession.user.email,
      nombre: perfil?.nombre || authSession.user.user_metadata?.nombre || authSession.user.email,
      rol: perfil?.rol || 'usuario'
    }
  };
}

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rutas-sesion')) || null; }
    catch { return null; }
  });

  useEffect(() => {
    let activa = true;
    async function sincronizar(authSession) {
      const nuevaSesion = await adaptarSesion(authSession);
      if (!activa) return;
      if (nuevaSesion) localStorage.setItem('rutas-sesion', JSON.stringify(nuevaSesion));
      else localStorage.removeItem('rutas-sesion');
      setSesion(nuevaSesion);
    }

    supabase.auth.getSession().then(({ data }) => sincronizar(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, authSession) => {
      // Evita ejecutar consultas a la base dentro del callback interno de Auth.
      queueMicrotask(() => sincronizar(authSession));
    });
    return () => { activa = false; listener.subscription.unsubscribe(); };
  }, []);

  async function iniciarSesion(correo, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: correo.trim().toLowerCase(), password
    });
    if (error) throw new Error(error.message);
    const nuevaSesion = await adaptarSesion(data.session);
    localStorage.setItem('rutas-sesion', JSON.stringify(nuevaSesion));
    setSesion(nuevaSesion);
  }

  async function crearCuenta(nombre, correo, password) {
    const { data, error } = await supabase.auth.signUp({
      email: correo.trim().toLowerCase(),
      password,
      options: { data: { nombre: nombre.trim() } }
    });
    if (error) throw new Error(error.message);
    if (!data.session) {
      throw new Error('La cuenta se creó. Revisa tu correo para confirmarla y luego inicia sesión.');
    }
    const nuevaSesion = await adaptarSesion(data.session);
    localStorage.setItem('rutas-sesion', JSON.stringify(nuevaSesion));
    setSesion(nuevaSesion);
  }

  async function cerrarSesion() {
    await supabase.auth.signOut();
    localStorage.removeItem('rutas-sesion');
    setSesion(null);
  }

  return <AuthContext.Provider value={{ sesion, iniciarSesion, crearCuenta, cerrarSesion }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
