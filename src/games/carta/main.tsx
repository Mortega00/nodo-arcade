import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/fredoka'
import '@fontsource/patrick-hand/400.css'
import App from './App'
import './styles/base.css'
import './styles/scenes.css'
import './styles/letter.css'
import './styles/journey.css'
import './styles/house.css'
import './styles/mailbox.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
