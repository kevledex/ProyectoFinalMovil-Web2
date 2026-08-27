import React, { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { estilosGlobal, colores } from '../styles/estilosGlobal';
import { movimientos as movimientosApi } from '../services/api';
import TarjetaMovimiento from '../components/TarjetaMovimiento';
import Pantalla from '../components/Pantalla';
import { Movimiento } from '../types/tipos';

export default function MovimientosClienteScreen() {
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);

  useFocusEffect(
    useCallback(() => {
      movimientosApi.obtenerTodos().then(setMovimientos).catch(() => {});
    }, [])
  );

  return (
    <Pantalla>
      <Text style={[estilosGlobal.titulo, { marginTop: 20 }]}>MOVIMIENTOS</Text>

      {movimientos.length === 0 ? (
        <View style={estilosGlobal.centrado}>
          <Text style={estilosGlobal.subtitulo}>No tienes movimientos</Text>
          <Text style={{ color: colores.textoGris, marginTop: 6, textAlign: 'center' }}>
            Cuando realices una operación aparecerá aquí.
          </Text>
        </View>
      ) : (
        <FlatList
          data={movimientos}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 20 }}
          renderItem={({ item }) => <TarjetaMovimiento datos={item} />}
        />
      )}
    </Pantalla>
  );
}
