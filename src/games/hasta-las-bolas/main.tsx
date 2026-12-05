import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource/bowlby-one/400.css'
import '@fontsource-variable/bricolage-grotesque'
import App from './App'
import './styles/ui.css'
import './styles/stage.css'
import './styles/actors.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
