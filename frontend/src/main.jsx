import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import "./index.scss";
import "../src/styles/main.scss";
import { AuthProvider } from './features/auth/context/auth.context.jsx';
import { MatchProvider } from './features/debate/context/match.context.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <MatchProvider>
        <App />
      </MatchProvider>
    </AuthProvider>
  </StrictMode>,
)
