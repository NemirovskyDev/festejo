import { Link } from 'react-router-dom'
import { Icone } from '../../componentes/Icone'
import { useTitulo } from '../../utilitarios/useTitulo'

export default function NaoEncontrada() {
  useTitulo('Página não encontrada · Festejo')
  return (
    <div className="conteiner secao pagina-aviso">
      <h1>Essa página não existe</h1>
      <p>O endereço pode ter sido digitado errado, ou a página mudou de lugar.</p>
      <div className="pagina-aviso__acoes">
        <Link to="/" className="botao botao--principal">
          Voltar ao início
          <Icone nome="seta" tamanho={18} />
        </Link>
        <Link to="/meus-planos" className="botao botao--contorno">
          Ver meus planos
        </Link>
      </div>
    </div>
  )
}
