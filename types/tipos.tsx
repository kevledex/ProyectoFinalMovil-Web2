export type Rol = 'CLIENTE' | 'ADMINISTRADOR';

export type Usuario = {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  saldo: number;
};

export type TipoMovimiento =
  | 'DEPOSITO'
  | 'RETIRO'
  | 'TRANSFERENCIA_ENVIADA'
  | 'TRANSFERENCIA_RECIBIDA'
  | 'TRANSFERENCIA';

export type Movimiento = {
  id: number;
  tipo: TipoMovimiento;
  monto: number;
  fecha: string;
  descripcion?: string;
  usuario?: Usuario;
};
