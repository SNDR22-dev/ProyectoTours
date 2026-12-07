import { createContext, useContext, useState } from 'react';

const API = 'http://localhost:3000';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('rutas-sesion')) || null;
    } catch {
      return null;
    }
  });

  async function iniciarSesion(correo, password) {
    const response = await fetch(API + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, password })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.mensaje || 'No se pudo iniciar sesión.');
    localStorage.setItem('rutas-sesion', JSON.stringify(data));
    setSesion(data);
  }

  async function crearCuenta(nombre, correo, password) {
    const response = await fetch(API + '/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, correo, password })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.mensaje || 'No se pudo crear la cuenta.');
    localStorage.setItem('rutas-sesion', JSON.stringify(data));
    setSesion(data);
  }

  async function cerrarSesion() {
    if (sesion?.token) {
      try {
        await fetch(API + '/auth/logout', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + sesion.token }
        });
      } catch {
        // Se limpia la sesión local aunque el servidor no responda.
      }
    }
    localStorage.removeItem('rutas-sesion');
    setSesion(null);
  }

  return <AuthContext.Provider value={{ sesion, iniciarSesion, crearCuenta, cerrarSesion }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
