import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { estilosGlobal, colores } from '../styles/estilosGlobal';
import { auth, movimientos as movimientosApi } from '../services/api';
import Pantalla from '../components/Pantalla';
import { TipoMovimiento, Usuario } from '../types/tipos';

type TipoFormulario = 'RETIRO' | 'TRANSFERENCIA';

export default function MovimientosFormClienteScreen() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [tipo, setTipo] = useState<TipoFormulario>('RETIRO');
  const [monto, setMonto] = useState('');
  const [usuarioDestinoId, setUsuarioDestinoId] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      auth.perfil().then(setUsuario).catch(() => {});
    }, [])
  );

  function limpiar() {
    setMonto('');
    setUsuarioDestinoId('');
    setDescripcion('');
  }

  async function realizarOperacion() {
    const montoNumero = Number(monto);

    if (!montoNumero || montoNumero <= 0 || !descripcion) {
      setMensaje('');
      setError('Completa el monto y la descripción');
      return;
    }

    if (tipo === 'TRANSFERENCIA' && !usuarioDestinoId) {
      setMensaje('');
      setError('Ingresa el ID del usuario destinatario');
      return;
    }

    setCargando(true);
    setError('');
    setMensaje('');

    try {
      if (tipo === 'RETIRO') {
        await movimientosApi.crear({
          tipo: 'RETIRO' as TipoMovimiento,
          monto: montoNumero,
          descripcion,
          usuario: usuario ? { id: usuario.id } : undefined,
        });
        setMensaje('Retiro realizado correctamente');
      } else {
        await movimientosApi.transferir({
          usuarioDestinoId: Number(usuarioDestinoId),
          monto: montoNumero,
          descripcion,
        });
        setMensaje('Transferencia realizada correctamente');
      }

      limpiar();
      auth.perfil().then(setUsuario).catch(() => {});
    } catch (e: any) {
      setError(e.message || 'No se pudo realizar la operación');
    } finally {
      setCargando(false);
    }
  }

  return (
    <Pantalla>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={estilosGlobal.contenido}>
        <Text style={estilosGlobal.titulo}>DEPÓSITOS Y RETIROS</Text>

        {usuario && (
          <View style={[estilosGlobal.tarjeta, { marginBottom: 20 }]}>
            <Text style={estilosGlobal.subtitulo}>Usuario: {usuario.nombre}</Text>
            <Text style={{ marginTop: 6, color: colores.textoGris }}>
              Saldo Disponible: ${usuario.saldo}
            </Text>
          </View>
        )}

        <View style={estilosGlobal.tarjeta}>
          <Text style={estilosGlobal.etiqueta}>Tipo de operación:</Text>
          <View style={styles.selector}>
            <TouchableOpacity
              style={[styles.opcion, tipo === 'RETIRO' && styles.opcionActiva]}
              onPress={() => setTipo('RETIRO')}
            >
              <Text style={[styles.textoOpcion, tipo === 'RETIRO' && styles.textoOpcionActiva]}>Retiro</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.opcion, tipo === 'TRANSFERENCIA' && styles.opcionActiva]}
              onPress={() => setTipo('TRANSFERENCIA')}
            >
              <Text style={[styles.textoOpcion, tipo === 'TRANSFERENCIA' && styles.textoOpcionActiva]}>
                Transferencia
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

          {tipo === 'TRANSFERENCIA' && (
            <>
              <Text style={estilosGlobal.etiqueta}>ID del usuario destinatario:</Text>
              <TextInput
                style={estilosGlobal.input}
                placeholder="Ingrese el ID del usuario"
                placeholderTextColor={colores.placeholder}
                value={usuarioDestinoId}
                onChangeText={setUsuarioDestinoId}
                keyboardType="numeric"
              />
            </>
          )}

          <Text style={estilosGlobal.etiqueta}>Descripción:</Text>
          <TextInput
            style={estilosGlobal.input}
            placeholder="Ingrese una descripción"
            placeholderTextColor={colores.placeholder}
            value={descripcion}
            onChangeText={setDescripcion}
          />

          {!!error && <Text style={estilosGlobal.error}>{error}</Text>}
          {!!mensaje && <Text style={estilosGlobal.exito}>{mensaje}</Text>}

          <TouchableOpacity
            style={[estilosGlobal.boton, cargando && estilosGlobal.botonDeshabilitado]}
            onPress={realizarOperacion}
            disabled={cargando}
          >
            <Text style={estilosGlobal.textoBoton}>
              {cargando ? 'Procesando...' : 'Realizar Movimiento'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
});
