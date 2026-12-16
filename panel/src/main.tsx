import '@fontsource/jersey-15/400.css'
import './estilos/app.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import { Store } from './datos/store'

createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><Store><App /></Store></BrowserRouter></StrictMode>)
