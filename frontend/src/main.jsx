import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { AvisoProvider } from './contexts/AvisoContext.jsx';
import { AlertasProvider } from './contexts/AlertasContext.jsx';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AvisoProvider>
          <AlertasProvider>
            <App />
          </AlertasProvider>
        </AvisoProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
