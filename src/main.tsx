import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './app/globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Toaster } from 'react-hot-toast';

// --- Fix for Safari 100vh bug on iPhone ---
const updateVH = () => {
  let vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
};
window.addEventListener('resize', updateVH);
window.addEventListener('orientationchange', updateVH);
updateVH();
// ------------------------------------------

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 2800,
          style: {
            background: "#0F1F38",
            color: "#F3F8F6",
            borderRadius: "6px",
            border: "2px solid #0F1F38",
            boxShadow: "4px 4px 0 #9FC5B9",
            padding: "10px 16px",
            fontWeight: 700,
            fontSize: "14px",
          },
        }}
      />
    </ThemeProvider>
  </React.StrictMode>
);
