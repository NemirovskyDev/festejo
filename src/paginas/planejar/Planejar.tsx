import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { Icone } from '../../componentes/Icone'
import { Passo, Passos } from '../../componentes/Passos'
import { montarPedido } from '../../servicos/agente'
import { apagarRascunho, criarPlano, lerPlano, lerRascunho, salvarPlano, salvarRascunho, type PlanoSalvo } from '../../servicos/armazenamento'
import { codificarRespostas } from '../../servicos/compartilhar'
import { calcularPlano, formatarReais } from '../../dominio/calculo'
import {
  ALCOOL_PADRAO,
  CoordenadasSchema,
  DURACOES,
  ESPACOS,
  LocalSchema,
  MAX_CONVIDADOS,
  MAX_ORCAMENTO,
  NOME_ESPACO,
  NOME_TIPO,
  RespostasSchema,
  TIPOS_FESTA,
  type Respostas,
} from '../../dominio/tipos'
import { ErroMapa, geocodificar } from '../../servicos/osm'
import { useTitulo } from '../../utilitarios/useTitulo'
import './Planejar.css'

/**
 * Passo a passo em 4 etapas. Os campos ficam como texto enquanto a pessoa digita e só viram
 * `Respostas` (validadas pelo zod) no fim. O rascunho vai para o localStorage a cada mudança.
 */

const DadosSchema = z.object({
  tipo: z.enum(TIPOS_FESTA).nullable().catch(null),
  data: z.string().max(10).catch(''),
  adultos: z.string().max(7).catch(''),
  criancas: z.string().max(7).catch(''),
  duracao: z.union([z.literal(3), z.literal(4), z.literal(5), z.literal(6)]).catch(4),
  /** null = segue o padrão do tipo de festa até a pessoa mexer. */
  alcool: z.boolean().nullable().catch(null),
  modoLocal: z.enum(['tenho', 'sugestoes']).catch('tenho'),
  endereco: z.string().max(200).catch(''),
  espaco: z.enum(ESPACOS).catch('salao'),
  orcamento: z.string().max(20).catch(''),
  semOrcamento: z.boolean().catch(false),
  coordenadas: CoordenadasSchema.nullable().catch(null),
  /** Endereço que gerou as coordenadas: se a pessoa mudar o texto, buscamos de novo. */
  enderecoBuscado: z.string().max(200).catch(''),
})
type Dados = z.infer<typeof DadosSchema>

type Campo = 'tipo' | 'data' | 'adultos' | 'criancas' | 'endereco' | 'orcamento'
type Erros = Partial<Record<Campo, string>>

const TOTAL_PASSOS = 4

/** Inteiro digitado (sem sinais, pontos ou letras); vazio vira `vazio`. */
function lerInteiro(texto: string, vazio: number): number {
  const t = texto.trim()
  if (!t) return vazio
  return /^\d{1,7}$/.test(t) ? Number(t) : Number.NaN
}

/** "R$ 3.500" ou "3500,90" viram 3500. Centavos são ignorados: o orçamento é em reais inteiros. */
function lerReais(texto: string): number {
  const inteiro = (texto.split(',')[0] ?? '').replace(/\D/g, '')
  return inteiro ? Number(inteiro) : Number.NaN
}

function hojeIso(): string {
  const d = new Date()
  const doisDigitos = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`
}

function validarPasso(passo: number, d: Dados): Erros {
  const erros: Erros = {}
  if (passo === 1) {
    if (!d.tipo) erros.tipo = 'Escolha o tipo de festa para continuar.'
    if (d.data && !/^\d{4}-\d{2}-\d{2}$/.test(d.data)) erros.data = 'Use uma data válida.'
    else if (d.data && d.data < hojeIso()) erros.data = 'Escolha uma data a partir de hoje, ou deixe em branco.'
  }
  if (passo === 2) {
    const adultos = lerInteiro(d.adultos, 0)
    const criancas = lerInteiro(d.criancas, 0)
    if (Number.isNaN(adultos)) erros.adultos = 'Use um número inteiro, sem pontos.'
    if (Number.isNaN(criancas)) erros.criancas = 'Use um número inteiro, sem pontos.'
    if (!erros.adultos && !erros.criancas) {
      const total = adultos + criancas
      if (total < 1) erros.adultos = 'Informe pelo menos 1 convidado.'
      else if (total > MAX_CONVIDADOS) erros.adultos = `Use no máximo ${MAX_CONVIDADOS.toLocaleString('pt-BR')} convidados no total.`
    }
  }
  if (passo === 3) {
    const endereco = d.endereco.trim()
    if (endereco.length < 2) {
      erros.endereco = d.modoLocal === 'tenho' ? 'Escreva o endereço ou o bairro.' : 'Escreva a cidade ou o bairro.'
    } else if (!LocalSchema.safeParse({ modo: 'tenho', endereco }).success) {
      erros.endereco = 'Use só letras, números e pontuação comum.'
    }
  }
  if (passo === 4 && !d.semOrcamento) {
    const valor = lerReais(d.orcamento)
    if (!d.orcamento.trim()) erros.orcamento = 'Informe um valor ou marque "Ainda não sei".'
    else if (Number.isNaN(valor) || valor < 1) erros.orcamento = 'Use um valor em reais, por exemplo 3.000.'
    else if (valor > MAX_ORCAMENTO) erros.orcamento = `Use um valor de até ${formatarReais(MAX_ORCAMENTO)}.`
  }
  return erros
}

/** Converte os campos em respostas validadas; null se ainda falta algo. */
function montarRespostas(d: Dados, comOrcamento = true): Respostas | null {
  const endereco = d.endereco.trim()
  const local = d.modoLocal === 'tenho' ? { modo: 'tenho' as const, endereco } : { modo: 'sugestoes' as const, endereco, espaco: d.espaco }
  const orcamento = comOrcamento && !d.semOrcamento ? lerReais(d.orcamento) : undefined
  const r = RespostasSchema.safeParse({
    tipo: d.tipo,
    data: d.data || undefined,
    adultos: lerInteiro(d.adultos, 0),
    criancas: lerInteiro(d.criancas, 0),
    duracao: d.duracao,
    alcool: d.alcool ?? (d.tipo ? ALCOOL_PADRAO[d.tipo] : false),
    local,
    orcamento: orcamento !== undefined && Number.isFinite(orcamento) ? orcamento : undefined,
  })
  return r.success ? r.data : null
}

function dadosDoPlano(p: PlanoSalvo): Dados {
  const r = p.respostas
  return DadosSchema.parse({
    tipo: r.tipo,
    data: r.data ?? '',
    adultos: String(r.adultos),
    criancas: r.criancas ? String(r.criancas) : '',
    duracao: r.duracao,
    alcool: r.alcool,
    modoLocal: r.local.modo,
    endereco: r.local.endereco,
    espaco: r.local.modo === 'sugestoes' ? r.local.espaco : 'salao',
    orcamento: r.orcamento ? String(r.orcamento) : '',
    semOrcamento: r.orcamento === undefined,
    coordenadas: p.coordenadas ?? null,
    enderecoBuscado: p.coordenadas ? r.local.endereco : '',
  })
}

interface Inicial {
  passo: number
  alcancado: number
  dados: Dados
  editando: PlanoSalvo | null
}

function estadoInicial(params: URLSearchParams): Inicial {
  const idEditar = params.get('editar')
  const editando = idEditar ? lerPlano(idEditar) : null
  if (editando) return { passo: 1, alcancado: TOTAL_PASSOS, dados: dadosDoPlano(editando), editando }

  const rascunho = lerRascunho()
  const dados = DadosSchema.parse(rascunho?.dados ?? {})
  let passo = rascunho?.passo ?? 1

  // Vindo da página inicial (faixa de tipos ou prévia ao vivo): o tipo já está escolhido.
  const tipo = z.enum(TIPOS_FESTA).safeParse(params.get('tipo'))
  if (tipo.success) {
    if (dados.tipo !== tipo.data) dados.alcool = null
    dados.tipo = tipo.data
    passo = 2
  }
  const convidados = lerInteiro(params.get('convidados') ?? '', Number.NaN)
  if (tipo.success && convidados >= 1 && convidados <= MAX_CONVIDADOS) {
    dados.adultos = String(convidados)
    dados.criancas = ''
  }
  return { passo, alcancado: passo, dados, editando: null }
}

export default function Planejar() {
  const id = useId()
  const navegar = useNavigate()
  const [params, setParams] = useSearchParams()
  const [inicial] = useState(() => estadoInicial(params))
  const editando = inicial.editando
  useTitulo(editando ? 'Editar respostas · Festejo' : 'Planejar minha festa · Festejo')

  const [passo, setPasso] = useState(inicial.passo)
  const [alcancado, setAlcancado] = useState(inicial.alcancado)
  const [dados, setDados] = useState<Dados>(inicial.dados)
  const [erros, setErros] = useState<Erros>({})
  const [ocupado, setOcupado] = useState(false)
  const [avisoMapa, setAvisoMapa] = useState('')
  const [erroGeral, setErroGeral] = useState('')
  const buscaRef = useRef<AbortController | null>(null)

  // Os parâmetros da URL já foram lidos: limpar evita que um recarregamento desfaça escolhas novas.
  useEffect(() => {
    if (params.has('tipo') || params.has('convidados')) setParams({}, { replace: true })
  }, [params, setParams])

  useEffect(() => {
    if (!editando) salvarRascunho({ passo, dados })
  }, [passo, dados, editando])

  useEffect(() => () => buscaRef.current?.abort(), [])

  const atualizar = (parcial: Partial<Dados>, limpar: Campo[] = []) => {
    setDados((d) => ({ ...d, ...parcial }))
    if (limpar.length) {
      setErros((e) => {
        const novo = { ...e }
        for (const c of limpar) delete novo[c]
        return novo
      })
    }
    setErroGeral('')
  }

  const focarPrimeiroErro = (e: Erros) => {
    const ordem: Campo[] = ['tipo', 'data', 'adultos', 'criancas', 'endereco', 'orcamento']
    const campo = ordem.find((c) => e[c])
    if (campo) requestAnimationFrame(() => document.getElementById(`${id}-${campo}`)?.focus())
  }

  const irPara = (n: number) => {
    setErros({})
    setPasso(n)
    setAlcancado((a) => Math.max(a, n))
  }

  async function buscarEndereco(): Promise<boolean> {
    const endereco = dados.endereco.trim()
    if (dados.coordenadas && dados.enderecoBuscado === endereco) return true
    buscaRef.current?.abort()
    const controle = new AbortController()
    buscaRef.current = controle
    setOcupado(true)
    setAvisoMapa('')
    try {
      const coordenadas = await geocodificar(endereco, controle.signal)
      setDados((d) => ({ ...d, coordenadas, enderecoBuscado: endereco }))
      return true
    } catch (erro) {
      if (controle.signal.aborted) return false
      if (erro instanceof ErroMapa && erro.tipo === 'nao-encontrado') {
        const e = { endereco: 'Não encontramos esse endereço. Tente com o bairro e a cidade.' }
        setErros(e)
        focarPrimeiroErro(e)
        return false
      }
      // Mapa fora do ar: dá para seguir. O plano tenta achar o endereço de novo quando abrir.
      setDados((d) => ({ ...d, coordenadas: null, enderecoBuscado: '' }))
      setAvisoMapa('O mapa não respondeu agora, mas dá para seguir. Os fornecedores aparecem no plano quando ele voltar.')
      return true
    } finally {
      if (buscaRef.current === controle) {
        buscaRef.current = null
        setOcupado(false)
      }
    }
  }

  function concluir() {
    const r = montarRespostas(dados)
    if (!r) {
      setErroGeral('Algumas respostas estão incompletas. Volte aos passos anteriores e confira.')
      return
    }
    const coordenadas = dados.coordenadas && dados.enderecoBuscado === r.local.endereco ? dados.coordenadas : undefined
    let plano: PlanoSalvo
    if (editando) {
      // As ideias de decoração dependem do tipo, dos convidados e do espaço; se algo disso mudou, pedimos de novo.
      const mesmaDecoracao = JSON.stringify(montarPedido(editando.respostas)) === JSON.stringify(montarPedido(r))
      plano = {
        ...editando,
        respostas: r,
        coordenadas,
        atualizadoEm: new Date().toISOString(),
        feitos: editando.feitos.filter((f) => f.startsWith(`${r.tipo}-`)),
        decoracao: mesmaDecoracao ? editando.decoracao : undefined,
        decoracaoOrigem: mesmaDecoracao ? editando.decoracaoOrigem : undefined,
      }
    } else {
      plano = criarPlano(r, coordenadas)
    }

    let salvo = false
    try {
      salvo = salvarPlano(plano)
    } catch {
      salvo = false
    }
    if (salvo) {
      apagarRascunho()
      navegar(`/plano/${plano.id}`)
    } else {
      // Navegador sem armazenamento (modo privado, por exemplo): o plano abre pelo link, sem salvar.
      navegar(`/plano/compartilhado#${codificarRespostas(r)}`)
    }
  }

  async function avancar() {
    if (ocupado) return
    const e = validarPasso(passo, dados)
    setErros(e)
    if (Object.keys(e).length) {
      focarPrimeiroErro(e)
      return
    }
    if (passo === 3 && !(await buscarEndereco())) return
    if (passo === TOTAL_PASSOS) {
      concluir()
      return
    }
    irPara(passo + 1)
  }

  const voltar = () => {
    if (passo > 1) irPara(passo - 1)
  }

  const alcool = dados.alcool ?? (dados.tipo ? ALCOOL_PADRAO[dados.tipo] : false)

  // Estimativa ao vivo no passo 4: ajuda a pessoa a decidir quanto quer gastar.
  const estimativa = useMemo(() => {
    const r = montarRespostas(dados, false)
    return r ? calcularPlano(r).orcamento.total : null
  }, [dados])

  const descreve = (campo: Campo, ajuda?: string) =>
    [erros[campo] ? `${id}-${campo}-erro` : '', ajuda ?? ''].filter(Boolean).join(' ') || undefined

  // Função comum, não componente: um componente criado no render remontaria o alerta a cada tecla.
  const erroDo = (campo: Campo) =>
    erros[campo] ? (
      <p id={`${id}-${campo}-erro`} className="erro-campo" role="alert">
        {erros[campo]}
      </p>
    ) : null

  return (
    <div className="planejar secao">
      <div className="conteiner planejar__conteiner">
        <header className="planejar__cabeca">
          <h1 className="planejar__titulo">{editando ? 'Ajuste o que mudou' : 'Vamos planejar sua festa'}</h1>
        </header>

        <Passos
          passo={passo}
          alcancado={alcancado}
          onIrPara={irPara}
          onAvancar={() => void avancar()}
          onVoltar={voltar}
          textoConcluir={editando ? 'Atualizar meu plano' : 'Montar meu plano'}
          ocupado={ocupado}
          textoOcupado="Procurando o endereço…"
        >
          <Passo titulo="Tipo">
            <h2 tabIndex={-1} className="planejar__pergunta">
              Que festa você vai dar?
            </h2>
            <fieldset className="planejar__grupo" aria-describedby={descreve('tipo')}>
              <legend className="so-leitor">Tipo de festa</legend>
              <div className="opcoes opcoes--tipos">
                {TIPOS_FESTA.map((t, i) => (
                  <label key={t} className="opcao">
                    <input
                      id={i === 0 ? `${id}-tipo` : undefined}
                      type="radio"
                      name={`${id}-tipo`}
                      value={t}
                      checked={dados.tipo === t}
                      onChange={() => atualizar({ tipo: t, alcool: null }, ['tipo'])}
                    />
                    <span className="opcao__texto">{NOME_TIPO[t]}</span>
                    <span className="opcao__marca" aria-hidden="true">
                      <Icone nome="check" tamanho={14} />
                    </span>
                  </label>
                ))}
              </div>
              {erroDo('tipo')}
            </fieldset>

            <div className="campo planejar__campo-curto">
              <label htmlFor={`${id}-data`}>
                Data da festa <span className="planejar__opcional">(opcional)</span>
              </label>
              <input
                id={`${id}-data`}
                type="date"
                className="entrada"
                min={hojeIso()}
                value={dados.data}
                onChange={(e) => atualizar({ data: e.target.value }, ['data'])}
                aria-invalid={erros.data ? true : undefined}
                aria-describedby={descreve('data', `${id}-data-ajuda`)}
              />
              <p id={`${id}-data-ajuda`} className="ajuda">
                Serve para montar os prazos do checklist.
              </p>
              {erroDo('data')}
            </div>
          </Passo>

          <Passo titulo="Convidados">
            <h2 tabIndex={-1} className="planejar__pergunta">
              Quantas pessoas vêm?
            </h2>
            <div className="planejar__dupla">
              <Contador
                id={`${id}-adultos`}
                rotulo="Adultos"
                valor={dados.adultos}
                onChange={(v) => atualizar({ adultos: v }, ['adultos', 'criancas'])}
                invalido={!!erros.adultos}
                descricao={descreve('adultos')}
              />
              <Contador
                id={`${id}-criancas`}
                rotulo="Crianças até 12 anos"
                valor={dados.criancas}
                onChange={(v) => atualizar({ criancas: v }, ['adultos', 'criancas'])}
                invalido={!!erros.criancas}
                descricao={descreve('criancas', `${id}-criancas-ajuda`)}
              />
            </div>
            <p id={`${id}-criancas-ajuda`} className="ajuda planejar__ajuda">
              Crianças comem menos, e isso muda o cálculo.
            </p>
            {erroDo('adultos')}
            {erroDo('criancas')}

            <fieldset className="planejar__grupo">
              <legend className="rotulo-grupo">Quanto tempo dura?</legend>
              <div className="opcoes opcoes--pilulas">
                {DURACOES.map((h) => (
                  <label key={h} className="opcao opcao--pilula">
                    <input
                      type="radio"
                      name={`${id}-duracao`}
                      value={h}
                      checked={dados.duracao === h}
                      onChange={() => atualizar({ duracao: h })}
                    />
                    <span className="opcao__texto">{h === 6 ? '6 h ou mais' : `${h} h`}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="planejar__checar">
              <input type="checkbox" checked={alcool} onChange={(e) => atualizar({ alcool: e.target.checked })} />
              <span>Vai ter bebida alcoólica para os adultos</span>
            </label>
          </Passo>

          <Passo titulo="Local">
            <h2 tabIndex={-1} className="planejar__pergunta">
              Onde vai ser?
            </h2>
            <fieldset className="planejar__grupo">
              <legend className="so-leitor">Você já tem o local?</legend>
              <div className="opcoes opcoes--duas">
                <label className="opcao opcao--grande">
                  <input
                    type="radio"
                    name={`${id}-modo`}
                    checked={dados.modoLocal === 'tenho'}
                    onChange={() => atualizar({ modoLocal: 'tenho' }, ['endereco'])}
                  />
                  <span className="opcao__texto">
                    <strong>Já tenho o local</strong>
                    <span>Buscamos fornecedores perto dele.</span>
                  </span>
                  <span className="opcao__marca" aria-hidden="true">
                    <Icone nome="check" tamanho={14} />
                  </span>
                </label>
                <label className="opcao opcao--grande">
                  <input
                    type="radio"
                    name={`${id}-modo`}
                    checked={dados.modoLocal === 'sugestoes'}
                    onChange={() => atualizar({ modoLocal: 'sugestoes' }, ['endereco'])}
                  />
                  <span className="opcao__texto">
                    <strong>Quero sugestões</strong>
                    <span>Mostramos salões e espaços na região.</span>
                  </span>
                  <span className="opcao__marca" aria-hidden="true">
                    <Icone nome="check" tamanho={14} />
                  </span>
                </label>
              </div>
            </fieldset>

            <div className="campo">
              <label htmlFor={`${id}-endereco`}>{dados.modoLocal === 'tenho' ? 'Endereço ou bairro' : 'Cidade ou bairro'}</label>
              <input
                id={`${id}-endereco`}
                type="text"
                className="entrada"
                autoComplete={dados.modoLocal === 'tenho' ? 'street-address' : 'address-level2'}
                maxLength={200}
                placeholder={dados.modoLocal === 'tenho' ? 'Rua Voluntários da Pátria, Botafogo, Rio de Janeiro' : 'Botafogo, Rio de Janeiro'}
                value={dados.endereco}
                onChange={(e) => atualizar({ endereco: e.target.value }, ['endereco'])}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    void avancar()
                  }
                }}
                aria-invalid={erros.endereco ? true : undefined}
                aria-describedby={descreve('endereco', `${id}-endereco-ajuda`)}
              />
              <p id={`${id}-endereco-ajuda`} className="ajuda">
                Usamos o endereço só para buscar fornecedores perto, no OpenStreetMap. Ele não é salvo em servidor nenhum.
              </p>
              {erroDo('endereco')}
            </div>

            {dados.modoLocal === 'sugestoes' && (
              <fieldset className="planejar__grupo">
                <legend className="rotulo-grupo">Que tipo de espaço?</legend>
                <div className="opcoes opcoes--pilulas">
                  {ESPACOS.map((e) => (
                    <label key={e} className="opcao opcao--pilula">
                      <input type="radio" name={`${id}-espaco`} checked={dados.espaco === e} onChange={() => atualizar({ espaco: e })} />
                      <span className="opcao__texto">{NOME_ESPACO[e]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            {avisoMapa && (
              <p className="aviso" role="status">
                {avisoMapa}
              </p>
            )}
          </Passo>

          <Passo titulo="Orçamento">
            <h2 tabIndex={-1} className="planejar__pergunta">
              Quanto você quer gastar?
            </h2>
            <div className="campo planejar__campo-curto">
              <label htmlFor={`${id}-orcamento`}>Valor total</label>
              <div className="planejar__moeda" data-desativado={dados.semOrcamento ? '' : undefined}>
                <span aria-hidden="true">R$</span>
                <input
                  id={`${id}-orcamento`}
                  type="text"
                  inputMode="numeric"
                  className="entrada"
                  autoComplete="off"
                  maxLength={20}
                  placeholder="3.000"
                  value={dados.orcamento}
                  disabled={dados.semOrcamento}
                  onChange={(e) => atualizar({ orcamento: e.target.value }, ['orcamento'])}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      void avancar()
                    }
                  }}
                  aria-invalid={erros.orcamento ? true : undefined}
                  aria-describedby={descreve('orcamento', `${id}-orcamento-ajuda`)}
                />
              </div>
              {erroDo('orcamento')}
            </div>
            <label className="planejar__checar">
              <input
                type="checkbox"
                checked={dados.semOrcamento}
                onChange={(e) => atualizar({ semOrcamento: e.target.checked }, ['orcamento'])}
              />
              <span>Ainda não sei, me dá uma estimativa</span>
            </label>
            <p id={`${id}-orcamento-ajuda`} className="ajuda planejar__ajuda">
              {estimativa !== null
                ? `Uma festa assim costuma custar cerca de ${formatarReais(estimativa)}. Se você não informar um valor, o plano mostra essa estimativa dividida por parte.`
                : 'Se você não informar um valor, o plano mostra quanto uma festa assim costuma custar.'}
            </p>
            {dados.coordenadas && dados.enderecoBuscado === dados.endereco.trim() && (
              <p className="planejar__local">
                <Icone nome="mapa" tamanho={16} />
                <span>
                  Local encontrado: <span className="planejar__local-nome">{dados.coordenadas.rotulo}</span>
                </span>
              </p>
            )}
          </Passo>
        </Passos>

        {erroGeral && (
          <p className="aviso aviso--erro planejar__erro-geral" role="alert">
            {erroGeral}
          </p>
        )}
      </div>
    </div>
  )
}

interface ContadorProps {
  id: string
  rotulo: string
  valor: string
  onChange: (valor: string) => void
  invalido: boolean
  descricao?: string
}

/** Campo numérico com botões − e + grandes, mais fáceis de tocar no celular que as setas do navegador. */
function Contador({ id, rotulo, valor, onChange, invalido, descricao }: ContadorProps) {
  const atual = lerInteiro(valor, 0)
  const mudar = (delta: number) => {
    const base = Number.isNaN(atual) ? 0 : atual
    onChange(String(Math.min(Math.max(base + delta, 0), MAX_CONVIDADOS)))
  }
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <div className="contador">
        <button type="button" className="contador__botao" onClick={() => mudar(-1)} aria-label={`Diminuir ${rotulo.toLowerCase()}`} disabled={!Number.isNaN(atual) && atual <= 0}>
          −
        </button>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          className="entrada contador__entrada numero"
          autoComplete="off"
          maxLength={7}
          placeholder="0"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalido || undefined}
          aria-describedby={descricao}
        />
        <button type="button" className="contador__botao" onClick={() => mudar(1)} aria-label={`Aumentar ${rotulo.toLowerCase()}`}>
          +
        </button>
      </div>
    </div>
  )
}
