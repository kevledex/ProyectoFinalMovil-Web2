import { StatusBar } from 'expo-status-bar';
import MainNavigator from './navigations/MainNavigator';

export default function App() {
  return (
    <>
      <MainNavigator />
      <StatusBar style="auto" />
    </>
  );
}
