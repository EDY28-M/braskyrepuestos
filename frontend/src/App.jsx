import ContactConfigurationGuard from './components/system/ContactConfigurationGuard';
import { QueryClient, QueryClientProvider, hydrate } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import NotificationContainer from './components/common/NotificationContainer';
import ChunkErrorBoundary from './components/common/ChunkErrorBoundary';
import AppRoutes from './routes';
import { initializePublicQueryCache, isPublicQuery } from './lib/publicQueryCache';
import { IS_DEMO } from './app/runtime';

// Configurar QueryClient con opciones optimizadas para rendimiento
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Tiempo antes de considerar datos obsoletos (5 minutos)
      staleTime: 5 * 60 * 1000,
      // Tiempo que los datos permanecen en caché (10 minutos)
      gcTime: 10 * 60 * 1000,
      // No refetch al volver al foco (mejor rendimiento)
      refetchOnWindowFocus: false,
      // No refetch al reconectar (los datos ya están en caché)
      refetchOnReconnect: false,
      // Reintentos configurados
      retry: (failureCount, error) => {
        // No reintentar en errores 4xx (cliente)
        if (error?.status >= 400 && error?.status < 500) return false;
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Habilitar placeholder data para mejor UX
      placeholderData: (previousData) => previousData,
    },
    mutations: {
      // Reintentos para mutaciones solo en errores de red
      retry: (failureCount, error) => {
        if (!error?.status && failureCount < 2) return true;
        return false;
      },
    },
  },
});

const stopPublicCache = initializePublicQueryCache(queryClient, { namespace: IS_DEMO ? 'demo' : 'real' });
// The server sends only anonymous catalog data; never hydrate private queries.
try {
  const element = document.getElementById('brasky-public-state');
  if (element) {
    const state = JSON.parse(element.textContent);
    hydrate(queryClient, { mutations: [], queries: (state.queries || []).filter(query => isPublicQuery(query) && query.state?.status === 'success') });
    element.remove();
  }
} catch { /* Fresh API requests remain available if serialized state is invalid. */ }
if (import.meta.hot) import.meta.hot.dispose(stopPublicCache);

function App() {
  return (
    <ChunkErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <NotificationProvider>
            <ContactConfigurationGuard />
            <AppRoutes />
            <NotificationContainer />
          </NotificationProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ChunkErrorBoundary>
  );
}

export default App;
