const API_HOST = '192.168.137.1';
export const API_URL = `http://${API_HOST}:8080/api`;

export const CLAVE_CORREO_RECORDADO = 'correoRecordado';

async function apiFetch(path: string, options: RequestInit = {}) {
  const respuesta = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const mensaje = datos?.error || datos?.mensaje || 'Ocurrió un error inesperado';
    throw new Error(mensaje);
  }

  return datos;
}

export const auth = {
  login: (email: string, password: string) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () => apiFetch('/auth/logout', { method: 'POST' }),

  perfil: () => apiFetch('/auth/perfil'),
};

export const usuarios = {
  obtenerTodos: () => apiFetch('/usuarios'),
  crear: (usuario: any) => apiFetch('/usuarios', { method: 'POST', body: JSON.stringify(usuario) }),
  actualizar: (id: number, usuario: any) =>
    apiFetch(`/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(usuario) }),
  eliminar: (id: number) => apiFetch(`/usuarios/${id}`, { method: 'DELETE' }),
};

export const movimientos = {
  obtenerTodos: () => apiFetch('/movimientos'),
  crear: (movimiento: any) => apiFetch('/movimientos', { method: 'POST', body: JSON.stringify(movimiento) }),
  transferir: (datos: { usuarioDestinoId: number; monto: number; descripcion: string }) =>
    apiFetch('/movimientos/transferencia', { method: 'POST', body: JSON.stringify(datos) }),
  actualizar: (id: number, movimiento: any) =>
    apiFetch(`/movimientos/${id}`, { method: 'PUT', body: JSON.stringify(movimiento) }),
  eliminar: (id: number) => apiFetch(`/movimientos/${id}`, { method: 'DELETE' }),
};
