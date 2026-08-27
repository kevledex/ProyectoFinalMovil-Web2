import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colores } from '../styles/estilosGlobal';
import { Usuario } from '../types/tipos';

export default function TarjetaUsuarioAdmin(props: {
  datos: Usuario;
  onEditar: () => void;
  onEliminar: () => void;
}) {
  const usuario = props.datos;

  return (
    <View style={styles.fila}>
      <View style={{ flex: 1 }}>
        <Text style={styles.nombreUsuario}>{usuario.nombre}</Text>
        <Text style={styles.datoFila}>{usuario.email}</Text>
        <Text style={styles.datoFila}>Rol: {usuario.rol} · Saldo: ${usuario.saldo}</Text>
      </View>

      <View style={styles.acciones}>
        <TouchableOpacity onPress={props.onEditar}>
          <Text style={styles.accionEditar}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={props.onEliminar}>
          <Text style={styles.accionEliminar}>Eliminar</Text>
        </TouchableOpacity>
      </View>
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
  },
  nombreUsuario: {
    color: colores.textoOscuro,
    fontWeight: '700',
    fontSize: 14,
  },
  datoFila: {
    color: colores.textoSecundario,
    fontSize: 12,
    marginTop: 2,
  },
  acciones: {
    alignItems: 'flex-end',
    gap: 6,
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
