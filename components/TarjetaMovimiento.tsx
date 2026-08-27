import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colores } from '../styles/estilosGlobal';
import { Movimiento } from '../types/tipos';

function esSalida(tipo: string) {
  return tipo === 'RETIRO' || tipo === 'TRANSFERENCIA_ENVIADA';
}

function editable(tipo: string) {
  return tipo === 'DEPOSITO' || tipo === 'RETIRO';
}

function formatearFecha(fecha: string) {
  if (!fecha) return '';
  const [fechaParte, horaParte] = fecha.split('T');
  const [anio, mes, dia] = fechaParte.split('-');
  const hora = horaParte ? horaParte.slice(0, 5) : '';
  return `${dia}/${mes}/${anio} ${hora}`;
}

export default function TarjetaMovimiento(props: {
  datos: Movimiento;
  onEditar?: () => void;
  onEliminar?: () => void;
}) {
  const movimiento = props.datos;

  return (
    <View style={styles.fila}>
      <View style={{ flex: 1 }}>
        <Text style={styles.descripcion}>{movimiento.descripcion}</Text>
        <Text style={styles.tipo}>{movimiento.tipo}</Text>
        <Text style={styles.fecha}>{formatearFecha(movimiento.fecha)}</Text>
      </View>

      <Text style={[styles.monto, { color: esSalida(movimiento.tipo) ? colores.salida : colores.entrada }]}>
        {esSalida(movimiento.tipo) ? '- ' : '+ '}${movimiento.monto}
      </Text>

      {(props.onEditar || props.onEliminar) && editable(movimiento.tipo) && (
        <View style={styles.acciones}>
          {props.onEditar && (
            <TouchableOpacity onPress={props.onEditar}>
              <Text style={styles.accionEditar}>Editar</Text>
            </TouchableOpacity>
          )}
          {props.onEliminar && (
            <TouchableOpacity onPress={props.onEliminar}>
              <Text style={styles.accionEliminar}>Eliminar</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colores.borde,
    flexWrap: 'wrap',
  },
  descripcion: {
    color: colores.textoOscuro,
    fontWeight: '600',
    fontSize: 14,
  },
  tipo: {
    color: colores.textoSecundario,
    fontSize: 12,
    marginTop: 2,
  },
  fecha: {
    color: colores.placeholder,
    fontSize: 11,
    marginTop: 4,
  },
  monto: {
    fontSize: 15,
    fontWeight: '700',
  },
  acciones: {
    flexDirection: 'row',
    gap: 14,
    width: '100%',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  accionEditar: {
    color: colores.verde,
    fontWeight: '600',
    fontSize: 12,
  },
  accionEliminar: {
    color: colores.salida,
    fontWeight: '600',
    fontSize: 12,
  },
});
