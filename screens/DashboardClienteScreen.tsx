import React, { useCallback, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useFocusEffect } from '@react-navigation/native';
import { estilosGlobal, colores } from '../styles/estilosGlobal';
import { auth, CLAVE_CORREO_RECORDADO } from '../services/api';
import Pantalla from '../components/Pantalla';
import { Usuario } from '../types/tipos';

export default function DashboardClienteScreen({ navigation }: any) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useFocusEffect(
    useCallback(() => {
      auth.perfil().then(setUsuario).catch(() => {});
    }, [])
  );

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
    <ScrollView style={{ flex: 1 }} contentContainerStyle={estilosGlobal.contenido}>
      <Text style={estilosGlobal.titulo}>DATOS DE LA CUENTA</Text>

      <View style={estilosGlobal.tarjeta}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={{ color: colores.textoGris }}>ID:</Text>
          <Text style={{ color: colores.textoOscuro, fontWeight: '700' }}>{usuario?.id}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={{ color: colores.textoGris }}>Nombre:</Text>
          <Text style={{ color: colores.textoOscuro, fontWeight: '700' }}>{usuario?.nombre}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={{ color: colores.textoGris }}>Correo:</Text>
          <Text style={{ color: colores.textoOscuro, fontWeight: '700' }}>{usuario?.email}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: colores.textoGris }}>Rol:</Text>
          <Text style={{ color: colores.textoOscuro, fontWeight: '700' }}>{usuario?.rol}</Text>
        </View>
      </View>

      <View style={[estilosGlobal.tarjeta, { backgroundColor: colores.verde, marginTop: 20 }]}>
        <Text style={{ color: colores.blanco, fontSize: 13 }}>Saldo disponible</Text>
        <Text style={{ color: colores.blanco, fontSize: 34, fontWeight: '700', marginTop: 4 }}>
          ${usuario?.saldo}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
        <TouchableOpacity
          style={[estilosGlobal.tarjeta, { flex: 1, alignItems: 'center' }]}
          onPress={() => navigation.navigate('Movimientos')}
        >
          <Text style={{ fontSize: 20 }}>↔</Text>
          <Text style={{ color: colores.textoOscuro, fontWeight: '600', marginTop: 6 }}>Movimientos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[estilosGlobal.tarjeta, { flex: 1, alignItems: 'center' }]}
          onPress={() => navigation.navigate('Operar')}
        >
          <Text style={{ fontSize: 20 }}>⇄</Text>
          <Text style={{ color: colores.textoOscuro, fontWeight: '600', marginTop: 6 }}>Depósitos y retiros</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[estilosGlobal.boton, { marginTop: 24 }]} onPress={cerrarSesion}>
        <Text style={estilosGlobal.textoBoton}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
    </Pantalla>
  );
}
