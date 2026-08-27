import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { estilosGlobal, colores } from '../styles/estilosGlobal';
import { movimientos as movimientosApi, usuarios as usuariosApi } from '../services/api';
import TarjetaMovimiento from '../components/TarjetaMovimiento';
import Pantalla from '../components/Pantalla';
import { Movimiento, TipoMovimiento, Usuario } from '../types/tipos';

type Grupo = {
  usuario: Usuario;
  title: string;
  data: Movimiento[];
};

export default function MovimientosAdminScreen() {
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  const [usuarioId, setUsuarioId] = useState('');
  const [tipo, setTipo] = useState<'DEPOSITO' | 'RETIRO'>('DEPOSITO');
  const [monto, setMonto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [editandoId, setEditandoId] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [])
  );

  function cargar() {
    movimientosApi.obtenerTodos().then((datos: Movimiento[]) => {
      const porUsuario: Record<number, Grupo> = {};

      datos.forEach((m) => {
        const u = m.usuario as Usuario;
        if (!u) return;
        if (!porUsuario[u.id]) {
          porUsuario[u.id] = { usuario: u, title: `${u.nombre} (ID ${u.id})`, data: [] };
        }
        porUsuario[u.id].data.push(m);
      });

      setGrupos(Object.values(porUsuario));
    }).catch(() => {});

    usuariosApi.obtenerTodos().then(setUsuarios).catch(() => {});
  }

  function nuevoMovimiento() {
    setEditandoId(null);
    setUsuarioId('');
    setTipo('DEPOSITO');
    setMonto('');
    setDescripcion('');
  }

  function editarMovimiento(m: Movimiento) {
    setEditandoId(m.id);
    setUsuarioId(String(m.usuario?.id ?? ''));
    setTipo(m.tipo as 'DEPOSITO' | 'RETIRO');
    setMonto(String(m.monto));
    setDescripcion(m.descripcion ?? '');
  }

  async function guardarMovimiento() {
    const montoNumero = Number(monto);
    if (!usuarioId || !montoNumero || montoNumero <= 0 || !descripcion) {
      return;
    }

    const movimiento = {
      tipo: tipo as TipoMovimiento,
      monto: montoNumero,
      descripcion,
      usuario: { id: Number(usuarioId) },
    };

    try {
      if (editandoId) {
        await movimientosApi.actualizar(editandoId, movimiento);
      } else {
        await movimientosApi.crear(movimiento);
      }
      nuevoMovimiento();
      cargar();
    } catch (e) {
      console.error('Error al guardar movimiento:', e);
    }
  }

  function eliminarMovimiento(id: number) {
    movimientosApi.eliminar(id).then(cargar).catch((e) => {
      console.error('Error al eliminar movimiento:', e);
    });
  }

  return (
    <Pantalla>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <SectionList
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 20 }}
      sections={grupos}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <>
          <Text style={estilosGlobal.titulo}>MOVIMIENTOS DE USUARIOS</Text>

          <View style={[estilosGlobal.tarjeta, { marginBottom: 20 }]}>
            <Text style={estilosGlobal.subtitulo}>
              {editandoId ? 'Editar Movimiento' : 'Nuevo Movimiento'}
            </Text>

            <Text style={[estilosGlobal.etiqueta, { marginTop: 14 }]}>ID de usuario:</Text>
            <TextInput
              style={estilosGlobal.input}
              placeholder="Ej: 1"
              placeholderTextColor={colores.placeholder}
              value={usuarioId}
              onChangeText={setUsuarioId}
              keyboardType="numeric"
            />
            {usuarios.length > 0 && (
              <Text style={styles.ayudaUsuarios}>
                {usuarios.map((u) => `${u.id}-${u.nombre}`).join('  ·  ')}
              </Text>
            )}

            <Text style={estilosGlobal.etiqueta}>Tipo:</Text>
            <View style={styles.selector}>
              <TouchableOpacity
                style={[styles.opcion, tipo === 'DEPOSITO' && styles.opcionActiva]}
                onPress={() => setTipo('DEPOSITO')}
              >
                <Text style={[styles.textoOpcion, tipo === 'DEPOSITO' && styles.textoOpcionActiva]}>
                  Depósito
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.opcion, tipo === 'RETIRO' && styles.opcionActiva]}
                onPress={() => setTipo('RETIRO')}
              >
                <Text style={[styles.textoOpcion, tipo === 'RETIRO' && styles.textoOpcionActiva]}>
                  Retiro
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={estilosGlobal.etiqueta}>Monto:</Text>
            <TextInput
              style={estilosGlobal.input}
              placeholder="Ingrese el monto"
              placeholderTextColor={colores.placeholder}
              value={monto}
              onChangeText={setMonto}
              keyboardType="numeric"
            />

            <Text style={estilosGlobal.etiqueta}>Descripción:</Text>
            <TextInput
              style={estilosGlobal.input}
              placeholder="Ingrese una descripción"
              placeholderTextColor={colores.placeholder}
              value={descripcion}
              onChangeText={setDescripcion}
            />

            <TouchableOpacity style={estilosGlobal.boton} onPress={guardarMovimiento}>
              <Text style={estilosGlobal.textoBoton}>
                {editandoId ? 'Actualizar Movimiento' : 'Crear Movimiento'}
              </Text>
            </TouchableOpacity>

            {editandoId !== null && (
              <TouchableOpacity style={[estilosGlobal.boton, styles.botonCancelar]} onPress={nuevoMovimiento}>
                <Text style={estilosGlobal.textoBoton}>Cancelar</Text>
              </TouchableOpacity>
            )}
          </View>
        </>
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.encabezadoUsuario}>
          <Text style={estilosGlobal.subtitulo}>{section.usuario.nombre}</Text>
          <Text style={styles.datoUsuario}>Correo: {section.usuario.email}</Text>
          <Text style={styles.datoUsuario}>Saldo: ${section.usuario.saldo}</Text>
        </View>
      )}
      renderItem={({ item }) => (
        <TarjetaMovimiento
          datos={item}
          onEditar={() => editarMovimiento(item)}
          onEliminar={() => eliminarMovimiento(item.id)}
        />
      )}
      ListEmptyComponent={
        <View style={estilosGlobal.centrado}>
          <Text style={estilosGlobal.subtitulo}>No existen movimientos registrados</Text>
        </View>
      }
    />
    </KeyboardAvoidingView>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  selector: {
    flexDirection: 'row',
    marginBottom: 18,
    gap: 10,
  },
  opcion: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 7,
    alignItems: 'center',
  },
  opcionActiva: {
    backgroundColor: colores.verde,
    borderColor: colores.verde,
  },
  textoOpcion: {
    color: colores.textoOscuro,
    fontWeight: '600',
    fontSize: 13,
  },
  textoOpcionActiva: {
    color: colores.blanco,
  },
  botonCancelar: {
    backgroundColor: colores.textoSecundario,
    marginTop: 10,
  },
  ayudaUsuarios: {
    color: colores.textoSecundario,
    fontSize: 11,
    marginBottom: 14,
  },
  encabezadoUsuario: {
    backgroundColor: colores.verdeClaro,
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    marginBottom: 8,
  },
  datoUsuario: {
    color: colores.textoOscuro,
    fontSize: 12,
    marginTop: 2,
  },
});
