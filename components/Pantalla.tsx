import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { estilosGlobal } from '../styles/estilosGlobal';

export default function Pantalla(props: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={estilosGlobal.pantalla} edges={['top']}>
      {props.children}
    </SafeAreaView>
  );
}
