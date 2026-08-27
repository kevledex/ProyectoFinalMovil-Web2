import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { estilosGlobal, colores } from '../styles/estilosGlobal';
import { auth, CLAVE_CORREO_RECORDADO } from '../services/api';
import Pantalla from '../components/Pantalla';
import { Usuario } from '../types/tipos';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    revisarBiometria();
  }, []);

  async function revisarBiometria() {
    const correo = await SecureStore.getItemAsync(CLAVE_CORREO_RECORDADO);
    if (!correo) return;
    setEmail(correo);
    autenticarConHuella();
  }

  function irAHome(perfil: Usuario) {
    const destino = perfil.rol === 'ADMINISTRADOR' ? 'AdminTabs' : 'ClienteTabs';
    navigation.reset({ index: 0, routes: [{ name: destino }] });
  }

  async function ingresar() {
    if (!email || !password) {
      setError('Completa el correo y la contraseña');
      return;
    }

    setCargando(true);

    try {
      await auth.login(email, password);
    } catch (e: any) {
      setError(`Correo o contraseña incorrectos (${e?.message || 'sin conexión con el servidor'})`);
      setCargando(false);
      return;
    }

    try {
      const perfil = await auth.perfil();
      await SecureStore.setItemAsync(CLAVE_CORREO_RECORDADO, email);
      setError('');
      irAHome(perfil);
    } catch (e: any) {
      setError(`Se inició sesión pero no se pudo cargar el perfil: ${e?.message || 'error desconocido'}`);
    } finally {
      setCargando(false);
    }
  }

  async function autenticarConHuella() {
    const correo = await SecureStore.getItemAsync(CLAVE_CORREO_RECORDADO);
    if (!correo) {
      setError('Debes iniciar sesión con tu correo y contraseña al menos una vez antes de usar la huella digital');
      return;
    }

    setError('');
    const resultado = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Ingresa tu huella digital',
      disableDeviceFallback: true,
    });

    if (resultado.success) {
      try {
        const perfil = await auth.perfil();
        irAHome(perfil);
      } catch {
        await SecureStore.deleteItemAsync(CLAVE_CORREO_RECORDADO);
        setError('Tu sesión expiró, inicia sesión de nuevo con tu contraseña');
      }
    }
  }

  return (
    <Pantalla>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={estilosGlobal.centrado}>
          <View style={[estilosGlobal.tarjeta, styles.contenedor]}>
            <Text style={estilosGlobal.titulo}>INICIAR SESIÓN</Text>

            <Text style={estilosGlobal.etiqueta}>Correo electrónico:</Text>
            <TextInput
              style={estilosGlobal.input}
              placeholder="Ingrese su correo electrónico"
              placeholderTextColor={colores.placeholder}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={estilosGlobal.etiqueta}>Contraseña:</Text>
            <View style={styles.contenedorInput}>
              <TextInput
                style={[estilosGlobal.input, styles.inputConIcono]}
                placeholder="Ingrese su contraseña"
                placeholderTextColor={colores.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!mostrarPassword}
              />
              <TouchableOpacity
                style={styles.iconoOjo}
                onPress={() => setMostrarPassword(!mostrarPassword)}
              >
                <Ionicons
                  name={mostrarPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colores.textoSecundario}
                />
              </TouchableOpacity>
            </View>

            {!!error && <Text style={estilosGlobal.error}>{error}</Text>}

            <TouchableOpacity
              style={[estilosGlobal.boton, cargando && estilosGlobal.botonDeshabilitado]}
              onPress={ingresar}
              disabled={cargando}
            >
              <Text style={estilosGlobal.textoBoton}>
                {cargando ? 'Ingresando...' : 'Iniciar Sesión'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.contenedorHuella} onPress={autenticarConHuella}>
              <Image style={styles.imagenHuella} source={require('../assets/images/huella.png')} />
              <Text style={styles.textoHuella}>Ingresar con huella digital</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    width: '100%',
    maxWidth: 420,
  },
  contenedorInput: {
    justifyContent: 'center',
  },
  inputConIcono: {
    paddingRight: 44,
  },
  iconoOjo: {
    position: 'absolute',
    right: 14,
    top: 0,
    bottom: 18,
    justifyContent: 'center',
  },
  contenedorHuella: {
    marginTop: 22,
    alignItems: 'center',
  },
  imagenHuella: {
    width: 60,
    height: 60,
  },
  textoHuella: {
    marginTop: 8,
    color: colores.verde,
    fontSize: 13,
    fontWeight: '600',
  },
});
