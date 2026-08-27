import React, { useCallback, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useFocusEffect } from '@react-navigation/native';
import { estilosGlobal, colores } from '../styles/estilosGlobal';
import { auth, usuarios as usuariosApi, CLAVE_CORREO_RECORDADO } from '../services/api';
import TarjetaUsuarioAdmin from '../components/TarjetaUsuarioAdmin';
import Pantalla from '../components/Pantalla';
import { Rol, Usuario } from '../types/tipos';

export default function DashboardAdminScreen({ navigation }: any) {
  const [usuarioAdmin, setUsuarioAdmin] = useState<Usuario | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<Rol>('CLIENTE');
  const [saldo, setSaldo] = useState('0');
  const [editandoId, setEditandoId] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [])
  );

  function cargar() {
    auth.perfil().then(setUsuarioAdmin).catch(() => {});
    usuariosApi.obtenerTodos().then(setUsuarios).catch(() => {});
  }

  function nuevoUsuario() {
    setEditandoId(null);
    setNombre('');
    setEmail('');
    setPassword('');
    setRol('CLIENTE');
    setSaldo('0');
  }

  function editarUsuario(u: Usuario) {
    setEditandoId(u.id);
    setNombre(u.nombre);
    setEmail(u.email);
    setPassword('');
    setRol(u.rol);
    setSaldo(String(u.saldo));
  }

  async function guardarUsuario() {
    if (!nombre || !email) {
      return;
    }

    const usuario = {
      nombre,
      email,
      password,
      rol,
      saldo: Number(saldo) || 0,
    };

    try {
      if (editandoId) {
        await usuariosApi.actualizar(editandoId, usuario);
      } else {
        await usuariosApi.crear(usuario);
      }
      nuevoUsuario();
      cargar();
    } catch (e) {
      console.error('Error al guardar usuario:', e);
    }
  }

  function eliminarUsuario(id: number) {
    usuariosApi.eliminar(id).then(cargar).catch((e) => {
      console.error('Error al eliminar usuario:', e);
    });
  }

  async function cerrarSesion() {
    try {
      await auth.logout();
    } finally {
      await SecureStore.deleteItemAsync(CLAVE_CORREO_RECORDADO);
      navigation.getParent()?.reset({ index: 0, routes: [{ name: 'Login' }] });
    }
  }

  return (
    <Pantalla>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <FlatList
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 20 }}
      data={usuarios}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <>
          <Text style={estilosGlobal.titulo}>MI CUENTA</Text>

          {usuarioAdmin && (
            <View style={[estilosGlobal.tarjeta, { marginBottom: 20 }]}>
              <Text style={{ color: colores.textoOscuro }}>
                <Text style={{ fontWeight: '700' }}>Nombre: </Text>{usuarioAdmin.nombre}
              </Text>
              <Text style={{ color: colores.textoOscuro, marginTop: 6 }}>
                <Text style={{ fontWeight: '700' }}>Correo: </Text>{usuarioAdmin.email}
              </Text>
              <Text style={{ color: colores.textoOscuro, marginTop: 6 }}>
                <Text style={{ fontWeight: '700' }}>Rol: </Text>{usuarioAdmin.rol}
              </Text>
            </View>
          )}

          <Text style={estilosGlobal.titulo}>ADMINISTRAR USUARIOS</Text>

          <View style={[estilosGlobal.tarjeta, { marginBottom: 20 }]}>
            <Text style={estilosGlobal.etiqueta}>Nombre:</Text>
            <TextInput
              style={estilosGlobal.input}
              placeholder="Ingrese el nombre"
              placeholderTextColor={colores.placeholder}
              value={nombre}
              onChangeText={setNombre}
            />

            <Text style={estilosGlobal.etiqueta}>Correo:</Text>
            <TextInput
              style={estilosGlobal.input}
              placeholder="Ingrese el correo"
              placeholderTextColor={colores.placeholder}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            {editandoId === null && (
              <>
                <Text style={estilosGlobal.etiqueta}>Contraseña:</Text>
                <TextInput
                  style={estilosGlobal.input}
                  placeholder="Ingrese la contraseña"
                  placeholderTextColor={colores.placeholder}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </>
            )}

            <Text style={estilosGlobal.etiqueta}>Rol:</Text>
            <View style={styles.selector}>
              <TouchableOpacity
                style={[styles.opcion, rol === 'CLIENTE' && styles.opcionActiva]}
                onPress={() => setRol('CLIENTE')}
              >
                <Text style={[styles.textoOpcion, rol === 'CLIENTE' && styles.textoOpcionActiva]}>Cliente</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.opcion, rol === 'ADMINISTRADOR' && styles.opcionActiva]}
                onPress={() => setRol('ADMINISTRADOR')}
              >
                <Text style={[styles.textoOpcion, rol === 'ADMINISTRADOR' && styles.textoOpcionActiva]}>
                  Administrador
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={estilosGlobal.etiqueta}>Saldo:</Text>
            <TextInput
              style={estilosGlobal.input}
              placeholder="Ingrese el saldo"
              placeholderTextColor={colores.placeholder}
              value={saldo}
              onChangeText={setSaldo}
              keyboardType="numeric"
            />

            <TouchableOpacity style={estilosGlobal.boton} onPress={guardarUsuario}>
              <Text style={estilosGlobal.textoBoton}>
                {editandoId ? 'Actualizar Usuario' : 'Crear Usuario'}
              </Text>
            </TouchableOpacity>

            {editandoId !== null && (
              <TouchableOpacity style={[estilosGlobal.boton, styles.botonCancelar]} onPress={nuevoUsuario}>
                <Text style={estilosGlobal.textoBoton}>Cancelar</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={estilosGlobal.titulo}>USUARIOS REGISTRADOS</Text>
        </>
      }
      renderItem={({ item }) => (
        <TarjetaUsuarioAdmin
          datos={item}
          onEditar={() => editarUsuario(item)}
          onEliminar={() => eliminarUsuario(item.id)}
        />
      )}
      ListEmptyComponent={
        <Text style={{ color: colores.textoGris, textAlign: 'center', marginBottom: 20 }}>
          No existen usuarios registrados.
        </Text>
      }
      ListFooterComponent={
        <TouchableOpacity style={[estilosGlobal.boton, { marginTop: 24 }]} onPress={cerrarSesion}>
          <Text style={estilosGlobal.textoBoton}>Cerrar sesión</Text>
        </TouchableOpacity>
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
});
