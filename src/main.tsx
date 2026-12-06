import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource/figtree/latin-400.css'
import '@fontsource/figtree/latin-600.css'
import './styles/global.css'
import { Layout } from './layout/Layout'
import { ErroDeRota } from './paginas/erros/ErroDeRota'

// Todas as páginas carregam sob demanda: o pacote principal fica só com React, rotas e o Layout,
// e cada página baixa o que usa (GSAP no início, zod no passo a passo e no plano, Leaflet só no mapa).
const Inicio = lazy(() => import('./paginas/inicio/Inicio').then((m) => ({ default: m.Inicio })))
const Planejar = lazy(() => import('./paginas/planejar/Planejar'))
const Plano = lazy(() => import('./paginas/plano/Plano'))
const MeusPlanos = lazy(() => import('./paginas/meus-planos/MeusPlanos'))
const NaoEncontrada = lazy(() => import('./paginas/erros/NaoEncontrada'))

// Altura de uma tela: sem isso o rodapé sobe enquanto a página baixa e "pula" quando ela chega (CLS).
const carregando = (
  <p className="conteiner secao carregando-pagina" aria-live="polite">
    Carregando…
  </p>
)
const sob = (el: React.ReactNode) => <Suspense fallback={carregando}>{el}</Suspense>

const roteador = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <ErroDeRota />,
    children: [
      { path: '/', element: sob(<Inicio />) },
      { path: '/planejar', element: sob(<Planejar />) },
      { path: '/plano/:id', element: sob(<Plano />) },
      { path: '/meus-planos', element: sob(<MeusPlanos />) },
      { path: '*', element: sob(<NaoEncontrada />) },
    ],
  },
])

const raiz = document.getElementById('root')
if (!raiz) throw new Error('Elemento #root não encontrado no index.html')

createRoot(raiz).render(
  <StrictMode>
    <RouterProvider router={roteador} />
  </StrictMode>,
)
