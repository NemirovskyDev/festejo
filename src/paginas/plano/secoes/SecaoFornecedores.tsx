import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { fornecedoresDoExemplo } from '../../../servicos/exemplo'
import type { Coordenadas, Respostas } from '../../../dominio/tipos'
import {
  CATEGORIAS_POR_TIPO,
  ErroMapa,
  NOME_CATEGORIA_FORNECEDOR,
  buscarFornecedores,
  chaveDeBusca,
  formatarDistancia,
  geocodificar,
  linkNoMapa,
  type CategoriaFornecedor,
  type Fornecedor,
} from '../../../servicos/osm'
import { limparCache } from '../../../servicos/cacheFornecedores'
import { Icone } from '../../../componentes/Icone'

const MapaFornecedores = lazy(() => import('./MapaFornecedores'))

const RAIO_INICIAL = 3000
const RAIO_AMPLIADO = 6000
const POR_PAGINA = 8

/**
 * Memória da sessão: voltar ao plano ou trocar de filtro não refaz a consulta.
 * shortcut: some ao recarregar a página; se o Overpass começar a limitar, trocar por sessionStorage.
 */
const cache = new Map<string, Fornecedor[]>()

type Estado =
  | { fase: 'carregando' }
  | { fase: 'pronto'; centro: { lat: number; lon: number }; lista: Fornecedor[] }
  | { fase: 'erro' }
  | { fase: 'sem-local' }

interface Props {
  respostas: Respostas
  coordenadas?: Coordenadas
  onCoordenadas: (c: Coordenadas) => void
  /** Quantos fornecedores achou; null enquanto busca; 'indisponivel' se o mapa falhou. */
  onContagem: (n: ContagemFornecedores) => void
  /** Plano de exemplo: usa a cópia fixa dos fornecedores (src/dados), sem depender do Overpass. */
  copiaFixa?: boolean
}

function categoriasDo(r: Respostas): CategoriaFornecedor[] {
  const base = CATEGORIAS_POR_TIPO[r.tipo]
  // Quem pediu sugestão de salão ou área externa vê os espaços primeiro.
  if (r.local.modo === 'sugestoes' && (r.local.espaco === 'salao' || r.local.espaco === 'externa')) {
    return ['saloes', ...base.filter((c) => c !== 'saloes')]
  }
  return base
}

/** Só dígitos e "+" no link de telefone: o valor vem de texto livre do mapa. */
export type ContagemFornecedores = number | null | 'indisponivel'

const linkTelefone =(t: string) => `tel:${t.replace(/[^\d+]/g, '')}`

export function SecaoFornecedores({ respostas, coordenadas, onCoordenadas, onContagem, copiaFixa = false }: Props) {
  const categorias = useMemo(() => categoriasDo(respostas), [respostas])
  const [raio, setRaio] = useState(RAIO_INICIAL)
  const [tentativa, setTentativa] = useState(0)
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' })
  const [filtro, setFiltro] = useState<CategoriaFornecedor | 'todas'>('todas')
  const [quantos, setQuantos] = useState(POR_PAGINA)

  const callbacks = useRef({ onCoordenadas, onContagem })
  useEffect(() => {
    callbacks.current = { onCoordenadas, onContagem }
  }, [onCoordenadas, onContagem])

  // Coordenadas como números, não como objeto: um objeto novo com os mesmos valores não refaz a busca.
  const lat = coordenadas?.lat
  const lon = coordenadas?.lon

  useEffect(() => {
    const controle = new AbortController()
    const rodar = async () => {
      setEstado({ fase: 'carregando' })
      callbacks.current.onContagem(null)
      let centro: { lat: number; lon: number }
      if (lat !== undefined && lon !== undefined) {
        centro = { lat, lon }
      } else {
        // Plano compartilhado ou mapa fora do ar no passo a passo: buscamos o endereço agora.
        try {
          const c = await geocodificar(respostas.local.endereco, controle.signal)
          if (controle.signal.aborted) return
          callbacks.current.onCoordenadas(c)
          return // as novas coordenadas disparam este efeito de novo, já com o centro
        } catch (erro) {
          if (controle.signal.aborted) return
          setEstado({ fase: erro instanceof ErroMapa && erro.tipo === 'nao-encontrado' ? 'sem-local' : 'erro' })
          return
        }
      }
      if (copiaFixa && raio === RAIO_INICIAL) {
        const fixos = await fornecedoresDoExemplo()
        if (controle.signal.aborted) return
        if (fixos) {
          setEstado({ fase: 'pronto', centro, lista: fixos })
          callbacks.current.onContagem(fixos.length)
          return
        }
      }
      const chave = chaveDeBusca(centro, categorias, raio)
      try {
        const lista = cache.get(chave) ?? (await buscarFornecedores(centro, categorias, raio, controle.signal))
        if (controle.signal.aborted) return
        cache.set(chave, lista)
        setEstado({ fase: 'pronto', centro, lista })
        callbacks.current.onContagem(lista.length)
      } catch {
        if (controle.signal.aborted) return
        setEstado({ fase: 'erro' })
        callbacks.current.onContagem('indisponivel') // o resumo do topo para de mostrar "carregando"
      }
    }
    void rodar()
    return () => controle.abort()
  }, [lat, lon, raio, categorias, respostas.local.endereco, tentativa, copiaFixa])

  const lista = useMemo(() => (estado.fase === 'pronto' ? estado.lista : []), [estado])
  const filtrados = useMemo(() => (filtro === 'todas' ? lista : lista.filter((f) => f.categoria === filtro)), [lista, filtro])
  const visiveis = useMemo(() => filtrados.slice(0, quantos), [filtrados, quantos])
  const contagem = (c: CategoriaFornecedor) => lista.filter((f) => f.categoria === c).length

  const tentarDeNovo = () => {
    cache.clear()
    limparCache()
    setTentativa((t) => t + 1)
  }

  return (
    <section id="fornecedores" className="plano-secao" aria-labelledby="titulo-fornecedores">
      <div className="plano-secao__cabeca">
        <h2 id="titulo-fornecedores">Locais e fornecedores</h2>
        <p>
          Lugares reais perto de {respostas.local.endereco}, num raio de {formatarDistancia(raio)}. Confirme horários e preços direto com
          cada um.
        </p>
      </div>

      <div className="plano-secao__corpo" aria-busy={estado.fase === 'carregando'}>
        {estado.fase === 'carregando' && (
          <p className="fornecedores__status" role="status">
            Buscando fornecedores perto…
          </p>
        )}

        {estado.fase === 'erro' && (
          <div className="aviso aviso--erro fornecedores__problema" role="alert">
            <p>O mapa não respondeu agora. Tente de novo em alguns segundos.</p>
            <button type="button" className="botao botao--contorno botao--pequeno" onClick={tentarDeNovo}>
              Tentar de novo
            </button>
          </div>
        )}

        {estado.fase === 'sem-local' && (
          <p className="aviso" role="status">
            Não encontramos o endereço deste plano no mapa. Edite as respostas usando o bairro e a cidade.
          </p>
        )}

        {estado.fase === 'pronto' && (
          <>
            <div className="filtros nao-imprimir" role="group" aria-label="Filtrar por categoria">
              <button
                type="button"
                className="filtro"
                aria-pressed={filtro === 'todas'}
                onClick={() => {
                  setFiltro('todas')
                  setQuantos(POR_PAGINA)
                }}
              >
                Tudo <span className="filtro__n">{lista.length}</span>
              </button>
              {categorias.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="filtro"
                  aria-pressed={filtro === c}
                  onClick={() => {
                    setFiltro(c)
                    setQuantos(POR_PAGINA)
                  }}
                >
                  {NOME_CATEGORIA_FORNECEDOR[c]} <span className="filtro__n">{contagem(c)}</span>
                </button>
              ))}
            </div>

            <div className="fornecedores">
              <div className="fornecedores__mapa nao-imprimir" role="region" aria-label="Mapa dos fornecedores (a lista ao lado tem os mesmos lugares)">
                <Suspense fallback={<div className="mapa mapa--carregando">Carregando o mapa…</div>}>
                  <MapaFornecedores centro={estado.centro} fornecedores={filtrados} />
                </Suspense>
              </div>

              <div className="fornecedores__lista">
                {filtrados.length === 0 ? (
                  <div className="fornecedores__vazio">
                    <p>Não achamos fornecedores dessa categoria perto.</p>
                    {raio < RAIO_AMPLIADO ? (
                      <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => setRaio(RAIO_AMPLIADO)}>
                        Ampliar a busca para {formatarDistancia(RAIO_AMPLIADO)}
                      </button>
                    ) : (
                      <p className="ajuda">O mapa aberto ainda não tem esses lugares cadastrados nesta região.</p>
                    )}
                  </div>
                ) : (
                  <>
                    <p className="fornecedores__status" role="status">
                      {filtrados.length === 1 ? '1 lugar encontrado' : `${filtrados.length} lugares encontrados`}
                    </p>
                    <ul className="fornecedores__itens">
                      {visiveis.map((f) => (
                        <li key={f.id} className="fornecedor">
                          <h3>{f.nome}</h3>
                          <p className="fornecedor__meta">
                            {NOME_CATEGORIA_FORNECEDOR[f.categoria]} · <span className="numero">{formatarDistancia(f.distanciaM)}</span>
                          </p>
                          {f.endereco && <p className="fornecedor__endereco">{f.endereco}</p>}
                          <p className="fornecedor__links nao-imprimir">
                            <a href={linkNoMapa(f)} target="_blank" rel="noopener noreferrer">
                              Ver no mapa
                              <Icone nome="externo" tamanho={14} rotulo="(abre em nova aba)" />
                            </a>
                            {f.telefone && <a href={linkTelefone(f.telefone)}>Ligar</a>}
                            {f.site && (
                              <a href={f.site} target="_blank" rel="noopener noreferrer nofollow">
                                Site
                                <Icone nome="externo" tamanho={14} rotulo="(abre em nova aba)" />
                              </a>
                            )}
                          </p>
                        </li>
                      ))}
                    </ul>
                    {filtrados.length > quantos && (
                      <button type="button" className="botao botao--contorno botao--pequeno fornecedores__mais nao-imprimir" onClick={() => setQuantos((q) => q + POR_PAGINA)}>
                        Mostrar mais {Math.min(POR_PAGINA, filtrados.length - quantos)}
                      </button>
                    )}
                    {raio < RAIO_AMPLIADO && filtro === 'todas' && lista.length < 6 && (
                      <button type="button" className="botao botao--contorno botao--pequeno nao-imprimir" onClick={() => setRaio(RAIO_AMPLIADO)}>
                        Ampliar a busca para {formatarDistancia(RAIO_AMPLIADO)}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
