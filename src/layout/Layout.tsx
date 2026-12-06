import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import './Layout.css'

// Sob demanda: GSAP e Lenis fora do pacote principal (ver utilitarios/rolagemSuave.ts).
type ModuloRolagem = typeof import('../utilitarios/rolagemSuave')
/** Preenchido quando o módulo chega; antes disso não há Lenis nem gatilhos dela para atualizar. */
let rolagem: ModuloRolagem | undefined
const carregarRolagem = () =>
  import('../utilitarios/rolagemSuave').then((m) => {
    rolagem = m
    return m
  })

/** Chama `fn` depois do evento load (e de um respiro), para não disputar rede e CPU com o conteúdo da página. */
function depoisDeCarregar(fn: () => void): () => void {
  let id: ReturnType<typeof setTimeout> | undefined
  const agendar = () => {
    id = setTimeout(fn, 200)
  }
  if (document.readyState === 'complete') agendar()
  else window.addEventListener('load', agendar, { once: true })
  return () => {
    window.removeEventListener('load', agendar)
    clearTimeout(id)
  }
}

/** Rolagem suave com a Lenis; se o módulo não carregar, a rolagem nativa continua funcionando. */
function useRolagemSuave() {
  useEffect(() => {
    let cancelado = false
    let desligar: (() => void) | undefined
    const cancelarAgenda = depoisDeCarregar(() => {
      carregarRolagem()
        .then((m) => {
          if (cancelado) return
          desligar = m.ligarRolagemSuave()
          m.atualizarGatilhos() // a página já pode ter criado gatilhos antes da Lenis chegar
        })
        .catch(() => {
          // Sem rolagem suave: nada quebra, só fica a rolagem do navegador.
        })
    })
    return () => {
      cancelado = true
      cancelarAgenda()
      desligar?.()
    }
  }, [])
}

/** A cada troca de página: volta ao topo e recalcula os gatilhos de rolagem. */
function useTopoAoNavegar() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    // Só se a rolagem suave já carregou: importar aqui puxaria o GSAP para o caminho crítico da primeira página.
    const id = requestAnimationFrame(() => rolagem?.atualizarGatilhos())
    return () => cancelAnimationFrame(id)
  }, [pathname])
}

export function Layout() {
  useRolagemSuave()
  useTopoAoNavegar()

  return (
    <>
      <a className="pular-conteudo" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="cabecalho sobre-escuro nao-imprimir">
        <div className="conteiner cabecalho__linha">
          <Link to="/" className="cabecalho__logo" aria-label="Festejo, página inicial">
            Festejo
          </Link>
          <nav aria-label="Principal" className="cabecalho__nav">
            <a href="/#como-funciona" className="cabecalho__link cabecalho__link--opcional">
              Como funciona
            </a>
            <NavLink to="/meus-planos" className="cabecalho__link">
              Meus planos
            </NavLink>
            <Link to="/planejar" className="botao botao--principal botao--pequeno">
              {/* Um span só por fora: o gap do botão flex separaria "Planejar" do complemento. */}
              <span>
                Planejar<span className="cabecalho__complemento"> minha festa</span>
              </span>
            </Link>
          </nav>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="rodape sobre-escuro nao-imprimir">
        <div className="conteiner rodape__linha">
          <span className="rodape__logo">Festejo</span>
          <p>
            © 2026 · Dados de mapa ©{' '}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
              colaboradores do OpenStreetMap
            </a>
          </p>
        </div>
      </footer>
    </>
  )
}
