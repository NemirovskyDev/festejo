import { useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icone } from '../../componentes/Icone'
import { apagarPlano, listarPlanos, type PlanoSalvo } from '../../servicos/armazenamento'
import { montarChecklist } from '../../dominio/checklist'
import { doTipo, formatarDataFesta, tituloDoPlano } from '../../dominio/tipos'
import { useTitulo } from '../../utilitarios/useTitulo'
import './MeusPlanos.css'

const atualizadoEm = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export default function MeusPlanos() {
  useTitulo('Meus planos · Festejo')
  const id = useId()
  const [planos, setPlanos] = useState<PlanoSalvo[]>(() => listarPlanos())
  const [apagando, setApagando] = useState<PlanoSalvo | null>(null)
  const [status, setStatus] = useState('')
  const dialogo = useRef<HTMLDialogElement>(null)
  const origemFoco = useRef<HTMLElement | null>(null)

  const pedirParaApagar = (p: PlanoSalvo, botao: HTMLElement) => {
    origemFoco.current = botao
    setApagando(p)
    dialogo.current?.showModal()
  }

  const fechar = () => dialogo.current?.close()

  const confirmar = () => {
    if (!apagando) return
    const ok = apagarPlano(apagando.id)
    if (ok) {
      setPlanos(listarPlanos())
      setStatus(`Plano ${doTipo(apagando.respostas.tipo)} apagado.`)
      // O botão de origem some com o cartão: o foco volta para o título da página.
      origemFoco.current = document.getElementById(`${id}-titulo`)
    } else {
      setStatus('Não conseguimos apagar agora. Tente de novo.')
    }
    fechar()
  }

  return (
    <div className="conteiner secao meus-planos">
      <div className="meus-planos__cabeca">
        <h1 id={`${id}-titulo`} tabIndex={-1}>
          Seus planos
        </h1>
        {planos.length > 0 && (
          <Link to="/planejar" className="botao botao--principal">
            <Icone nome="mais" tamanho={18} />
            Novo plano
          </Link>
        )}
      </div>
      <p className="so-leitor" role="status">
        {status}
      </p>

      {planos.length === 0 ? (
        <div className="meus-planos__vazio">
          <span className="meus-planos__icone" aria-hidden="true">
            <Icone nome="balao" tamanho={28} />
          </span>
          <h2>Nenhum plano por aqui ainda</h2>
          <p>Planeje sua primeira festa e ela fica salva neste navegador.</p>
          <Link to="/planejar" className="botao botao--principal">
            Planejar minha festa
            <Icone nome="seta" tamanho={18} />
          </Link>
        </div>
      ) : (
        <ul className="meus-planos__lista">
          {planos.map((p) => {
            const tarefas = montarChecklist(p.respostas)
            const feitos = tarefas.filter((t) => p.feitos.includes(t.id)).length
            const titulo = tituloDoPlano(p.respostas)
            return (
              <li key={p.id} className="cartao-plano">
                <h2>
                  <Link to={`/plano/${p.id}`} className="cartao-plano__link">
                    {titulo}
                  </Link>
                </h2>
                <p className="cartao-plano__meta">
                  {p.respostas.data ? formatarDataFesta(p.respostas.data) : 'Sem data definida'} · {p.respostas.local.endereco}
                </p>
                <div className="cartao-plano__progresso">
                  <span className="numero">
                    Checklist: {feitos} de {tarefas.length}
                  </span>
                  <progress className="progresso" max={tarefas.length} value={feitos} aria-label={`Checklist ${doTipo(p.respostas.tipo)}`} />
                </div>
                <div className="cartao-plano__rodape">
                  <span className="cartao-plano__data">Atualizado em {atualizadoEm(p.atualizadoEm)}</span>
                  <button
                    type="button"
                    className="botao botao--contorno botao--pequeno cartao-plano__apagar"
                    onClick={(e) => pedirParaApagar(p, e.currentTarget)}
                    aria-label={`Apagar o plano ${doTipo(p.respostas.tipo)}: ${titulo}`}
                  >
                    <Icone nome="lixeira" tamanho={16} />
                    Apagar
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <dialog
        ref={dialogo}
        className="dialogo"
        aria-labelledby={`${id}-dialogo-titulo`}
        aria-describedby={`${id}-dialogo-texto`}
        onClose={() => {
          setApagando(null)
          origemFoco.current?.focus()
        }}
        onClick={(e) => {
          // Clique no fundo escurecido fecha, como o Esc.
          if (e.target === e.currentTarget) fechar()
        }}
      >
        <div className="dialogo__conteudo">
          <h2 id={`${id}-dialogo-titulo`}>{apagando ? `Apagar o plano ${doTipo(apagando.respostas.tipo)}?` : 'Apagar o plano?'}</h2>
          <p id={`${id}-dialogo-texto`}>Isso não pode ser desfeito.</p>
          <div className="dialogo__acoes">
            <button type="button" className="botao botao--contorno" onClick={fechar} autoFocus>
              Manter
            </button>
            <button type="button" className="botao botao--perigo" onClick={confirmar}>
              Apagar plano
            </button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
