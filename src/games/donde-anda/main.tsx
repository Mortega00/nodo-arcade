import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/fredoka'
import '@fontsource/patrick-hand/400.css'
import App from './App'
// Mismo lenguaje visual que la carta (tokens, botones, subtítulos); después, lo propio del mapa.
import '../carta/styles/base.css'
import './donde.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
