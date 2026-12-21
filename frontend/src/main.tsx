import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import AppRouter from './routes/appRouter';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartProvider';
import { ErrorBoundary } from './components/feedback';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <CartProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </CartProvider>
    </ErrorBoundary>
  </StrictMode>,
);
