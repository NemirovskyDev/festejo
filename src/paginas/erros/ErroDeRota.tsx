import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { useTitulo } from '../../utilitarios/useTitulo'

/**
 * Tela de erro do roteador. Substitui o layout inteiro, então não depende de nada que possa ter falhado:
 * sem rolagem suave, sem GSAP, só o essencial. Também cobre falha ao baixar uma página lazy
 * (por exemplo, depois de um deploy novo com a aba antiga aberta).
 */
export function ErroDeRota() {
  const erro = useRouteError()
  useTitulo('Algo deu errado · Festejo')
  const naoAchou = isRouteErrorResponse(erro) && erro.status === 404

  if (import.meta.env.DEV) console.error(erro)

  return (
    <main id="conteudo" className="conteiner secao pagina-aviso">
      <h1>{naoAchou ? 'Essa página não existe' : 'Algo deu errado por aqui'}</h1>
      <p>
        {naoAchou
          ? 'O endereço pode ter sido digitado errado.'
          : 'Recarregue a página. Seus planos continuam salvos neste navegador.'}
      </p>
      <div className="pagina-aviso__acoes">
        {!naoAchou && (
          <button type="button" className="botao botao--principal" onClick={() => window.location.reload()}>
            Recarregar
          </button>
        )}
        <Link to="/" className={naoAchou ? 'botao botao--principal' : 'botao botao--contorno'}>
          Voltar ao início
        </Link>
      </div>
    </main>
  )
}
