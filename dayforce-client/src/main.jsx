import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import 'primeicons/primeicons.css';
import 'primereact/resources/primereact.css';
import { ThemeProvider } from './Contexts/ThemeContext'
import { TimeZoneProvider } from './Contexts/TimeZoneContext'

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
      <ThemeProvider>
        <TimeZoneProvider>
          <App />
        </TimeZoneProvider>
      </ThemeProvider>
    </BrowserRouter>
)
