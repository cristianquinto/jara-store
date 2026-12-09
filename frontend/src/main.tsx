import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/authContext';
import { CartProvider } from './context/CartContext';
import './index.css';

// Las versiones anteriores guardaban copias locales de los módulos (claves gescom_*).
// Ya no se usan: todo se lee y guarda en el servidor.
Object.keys(localStorage)
  .filter((clave) => clave.startsWith('gescom_'))
  .forEach((clave) => localStorage.removeItem(clave));

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);