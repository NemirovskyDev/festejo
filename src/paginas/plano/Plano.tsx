import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ContaNumero } from '../../componentes/ContaNumero'
import { Icone } from '../../componentes/Icone'
import { SecaoChecklist } from './secoes/SecaoChecklist'
import { SecaoCompras } from './secoes/SecaoCompras'
import { SecaoDecoracao } from './secoes/SecaoDecoracao'
import { SecaoFornecedores, type ContagemFornecedores } from './secoes/SecaoFornecedores'
import { SecaoOrcamento } from './secoes/SecaoOrcamento'
import type { ResultadoDecoracao } from '../../servicos/agente'
import { criarPlano, lerPlano, salvarPlano, type PlanoSalvo } from '../../servicos/armazenamento'
import { decodificarRespostas, linkCompartilhavel } from '../../servicos/compartilhar'
import { calcularPlano, formatarReais } from '../../dominio/calculo'
import { montarChecklist } from '../../dominio/checklist'
import { formatarDataFesta, tituloDoPlano, type Coordenadas } from '../../dominio/tipos'
import { useTitulo } from '../../utilitarios/useTitulo'
import './Plano.css'

/** Passa o tamanho do texto ao CSS, que encolhe o número só quando ele não cabe no cartão (festas enormes). */
const larguraDoNumero = (texto: string) => ({ '--caracteres': texto.length }) as CSSProperties

type Origem = 'salvo' | 'exemplo' | 'compartilhado'

/** Plano de exemplo da página inicial e da apresentação: churrasco em Botafogo. */
const EXEMPLO: PlanoSalvo = {
  id: 'exemplo',
  criadoEm: '2026-12-05T12:00:00.000Z',
  atualizadoEm: '2026-12-05T12:00:00.000Z',
  respostas: {
    tipo: 'churrasco',
    data: '2027-01-16',
    adultos: 36,
    criancas: 4,
    duracao: 4,
    alcool: true,
    local: { modo: 'tenho', endereco: 'Botafogo, Rio de Janeiro' },
    orcamento: 3000,
  },
  feitos: ['churrasco-lista', 'churrasco-convite', 'churrasco-churrasqueira'],
  coordenadas: { lat: -22.9519, lon: -43.184, rotulo: 'Botafogo, Rio de Janeiro, RJ' },
}

function abrir(id: string | undefined, hash: string): { origem: Origem; plano: PlanoSalvo } | { erro: 'nao-achado' | 'link-invalido' } {
  if (id === 'exemplo') return { origem: 'exemplo', plano: EXEMPLO }
  if (id === 'compartilhado') {
    const respostas = decodificarRespostas(hash)
    if (!respostas) return { erro: 'link-invalido' }
    const agora = new Date().toISOString()
    return { origem: 'compartilhado', plano: { id: 'compartilhado', criadoEm: agora, atualizadoEm: agora, respostas, feitos: [] } }
  }
  const plano = id ? lerPlano(id) : null
  return plano ? { origem: 'salvo', plano } : { erro: 'nao-achado' }
}

export default function Plano() {
  const { id } = useParams()
  const { hash } = useLocation()
  // A chave reinicia o estado ao trocar de plano sem desmontar a rota.
  return <PlanoAberto key={`${id ?? ''}${hash}`} id={id} hash={hash} />
}

function PlanoAberto({ id, hash }: { id?: string; hash: string }) {
  const [aberto] = useState(() => abrir(id, hash))
  if ('erro' in aberto) return <PlanoNaoEncontrado motivo={aberto.erro} />
  return <Painel origem={aberto.origem} inicial={aberto.plano} />
}

function PlanoNaoEncontrado({ motivo }: { motivo: 'nao-achado' | 'link-invalido' }) {
  useTitulo('Plano não encontrado · Festejo')
  return (
    <div className="conteiner secao plano-vazio">
      <h1>{motivo === 'link-invalido' ? 'Este link de plano não abriu' : 'Não encontramos esse plano'}</h1>
      <p>
        {motivo === 'link-invalido'
          ? 'O link pode ter sido cortado ao ser copiado. Peça para a pessoa enviar de novo.'
          : 'Ele pode ter sido apagado, ou foi salvo em outro navegador. Os planos ficam guardados só no navegador onde foram criados.'}
      </p>
      <div className="plano-vazio__acoes">
        <Link to="/planejar" className="botao botao--principal">
          Planejar minha festa
          <Icone nome="seta" tamanho={18} />
        </Link>
        <Link to="/meus-planos" className="botao botao--contorno">
          Ver meus planos
        </Link>
      </div>
    </div>
  )
}

function Painel({ origem, inicial }: { origem: Origem; inicial: PlanoSalvo }) {
  const navegar = useNavigate()
  const [plano, setPlano] = useState(inicial)
  const [fornecedoresPerto, setFornecedoresPerto] = useState<ContagemFornecedores>(null)
  const [status, setStatus] = useState(origem === 'salvo' ? 'Plano salvo neste navegador.' : '')
  const [linkManual, setLinkManual] = useState('')
  const linkRef = useRef<HTMLInputElement>(null)
  // Quando a cópia automática falha, o link aparece já focado e selecionado (onFocus): no celular basta "Copiar".
  useEffect(() => {
    if (linkManual) linkRef.current?.focus()
  }, [linkManual])
  // Espelho síncrono do plano: duas mudanças seguidas (ideias e coordenadas chegando juntas) não se perdem.
  const atual = useRef(inicial)

  const r = plano.respostas
  const titulo = tituloDoPlano(r)
  useTitulo(`${titulo} · Festejo`)
  const calculo = useMemo(() => calcularPlano(r), [r])
  const totalTarefas = useMemo(() => montarChecklist(r).length, [r])

  // Grava a cada mudança feita aqui (checklist, ideias, coordenadas), nunca só por abrir o plano.
  const mudar = useCallback(
    (f: (p: PlanoSalvo) => PlanoSalvo) => {
      const novo = f(atual.current)
      atual.current = novo
      setPlano(novo)
      if (origem !== 'salvo') return
      let ok = false
      try {
        ok = salvarPlano({ ...novo, atualizadoEm: new Date().toISOString() })
      } catch {
        ok = false
      }
      if (!ok) setStatus('Não conseguimos salvar a última mudança neste navegador. Use o link de compartilhar para guardar o plano.')
    },
    [origem],
  )

  const aoAlternar = useCallback(
    (idTarefa: string, feito: boolean) =>
      mudar((p) => ({ ...p, feitos: feito ? [...new Set([...p.feitos, idTarefa])] : p.feitos.filter((f) => f !== idTarefa) })),
    [mudar],
  )
  const aoReceberIdeias = useCallback(
    (d: ResultadoDecoracao) => mudar((p) => ({ ...p, decoracao: d.ideias, decoracaoOrigem: d.origem })),
    [mudar],
  )
  const aoAcharLocal = useCallback((c: Coordenadas) => mudar((p) => ({ ...p, coordenadas: c })), [mudar])

  async function compartilhar() {
    setLinkManual('')
    const link = linkCompartilhavel(r, window.location.origin)
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: titulo, text: 'Olha o plano da festa que montei no Festejo:', url: link })
        setStatus('Link compartilhado.')
        return
      } catch (erro) {
        if (erro instanceof DOMException && erro.name === 'AbortError') return
        // Outros erros (permissão negada, por exemplo): cai para copiar.
      }
    }
    try {
      await navigator.clipboard.writeText(link)
      setStatus('Link copiado. É só colar onde quiser.')
    } catch {
      setStatus('Não deu para copiar sozinho. Copie o link abaixo.')
      setLinkManual(link)
    }
  }

  function salvarCopia() {
    const novo = { ...criarPlano(r, plano.coordenadas), feitos: plano.feitos, decoracao: plano.decoracao, decoracaoOrigem: plano.decoracaoOrigem }
    let ok = false
    try {
      ok = salvarPlano(novo)
    } catch {
      ok = false
    }
    if (ok) navegar(`/plano/${novo.id}`)
    else setStatus('Este navegador não deixa salvar planos. Use o link de compartilhar para guardar este.')
  }

  const linhaApoio = [r.local.endereco, r.duracao === 6 ? '6 horas ou mais' : `${r.duracao} horas`, r.data ? formatarDataFesta(r.data) : null].filter(Boolean)

  return (
    <article className="plano">
      <header className="plano__cabeca">
        <div className="conteiner plano__cabeca-grade">
          <div className="plano__titulos">
            {origem !== 'salvo' && (
              <span className="selo plano__selo">{origem === 'exemplo' ? 'Exemplo' : 'Plano compartilhado'}</span>
            )}
            <h1>{titulo}</h1>
            <p className="plano__apoio">{linhaApoio.join(' · ')}</p>
          </div>

          <div className="plano__acoes nao-imprimir">
            {origem === 'salvo' ? (
              <Link to={`/planejar?editar=${plano.id}`} className="botao botao--contorno botao--pequeno">
                <Icone nome="editar" tamanho={16} />
                Editar respostas
              </Link>
            ) : (
              <button type="button" className="botao botao--contorno botao--pequeno" onClick={salvarCopia}>
                <Icone nome="mais" tamanho={16} />
                Salvar nos meus planos
              </button>
            )}
            <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => void compartilhar()}>
              <Icone nome="compartilhar" tamanho={16} />
              Compartilhar link
            </button>
            <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => window.print()}>
              <Icone nome="imprimir" tamanho={16} />
              Salvar em PDF
            </button>
          </div>
        </div>
        <div className="conteiner nao-imprimir">
          <p className="plano__status" role="status">
            {status}
          </p>
          {linkManual && (
            <input ref={linkRef} className="entrada plano__link" readOnly value={linkManual} aria-label="Link do plano" onFocus={(e) => e.currentTarget.select()} />
          )}
        </div>
      </header>

      <div className="conteiner">
        <dl className="resumo">
          <div className="resumo__item resumo__item--destaque">
            <dt>{r.orcamento !== undefined ? 'Custo estimado' : 'Orçamento estimado'}</dt>
            <dd className="numero" style={larguraDoNumero(formatarReais(calculo.orcamento.total))}>
              <ContaNumero valor={calculo.orcamento.total} formatar={formatarReais} />
            </dd>
          </div>
          <div className="resumo__item">
            <dt>Convidados</dt>
            <dd className="numero" style={larguraDoNumero(calculo.convidados.toLocaleString('pt-BR'))}>
              {calculo.convidados.toLocaleString('pt-BR')}
            </dd>
          </div>
          <div className="resumo__item">
            <dt>Itens no checklist</dt>
            <dd className="numero">{totalTarefas}</dd>
          </div>
          <div className="resumo__item">
            <dt>Fornecedores perto</dt>
            <dd className="numero">
              {fornecedoresPerto === 'indisponivel' ? (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="so-leitor">indisponível agora</span>
                </>
              ) : fornecedoresPerto === null ? (
                <>
                  <span aria-hidden="true">…</span>
                  <span className="so-leitor">buscando</span>
                </>
              ) : (
                fornecedoresPerto
              )}
            </dd>
          </div>
        </dl>

        <nav className="plano__indice nao-imprimir" aria-label="Partes do plano">
          <a href="#compras">Comida e bebida</a>
          <a href="#orcamento">Orçamento</a>
          <a href="#decoracao">Decoração</a>
          <a href="#fornecedores">Fornecedores</a>
          <a href="#checklist">Checklist</a>
        </nav>

        <SecaoCompras calculo={calculo} />
        <SecaoOrcamento orcamento={calculo.orcamento} dicas={calculo.dicasEconomia} />
        <SecaoDecoracao respostas={r} salvas={plano.decoracao} origemSalva={plano.decoracaoOrigem} onIdeias={aoReceberIdeias} />
        <SecaoFornecedores respostas={r} coordenadas={plano.coordenadas} onCoordenadas={aoAcharLocal} onContagem={setFornecedoresPerto} copiaFixa={origem === 'exemplo'} />
        <SecaoChecklist respostas={r} feitos={plano.feitos} onAlternar={aoAlternar} />
      </div>
    </article>
  )
}
