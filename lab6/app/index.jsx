import { Redirect } from 'expo-router';
import { Loader } from '../components/ui';
import { useAuth } from '../context/AuthContext';

// Стартовий маршрут: авторизованого користувача — у профіль, інакше — на вхід
export default function Index() {
  const { user, initializing } = useAuth();
  if (initializing) return <Loader />;
  return <Redirect href={user ? '/profile' : '/login'} />;
}
