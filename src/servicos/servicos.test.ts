// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { montarPedido, pedirDecoracao, urlDoAgente } from './agente'
import { apagarPlano, criarPlano, lerPlano, lerRascunho, listarPlanos, salvarPlano, salvarRascunho } from './armazenamento'
import { codificarRespostas, decodificarRespostas } from './compartilhar'
import { IDEIAS_RESERVA } from '../dominio/decoracao'
import type { Respostas } from '../dominio/tipos'
import {
  ErroMapa,
  SERVIDORES_OVERPASS,
  buscarFornecedores,
  chaveDeBusca,
  distanciaMetros,
  interpretarNominatim,
  interpretarOverpass,
  montarConsultaOverpass,
} from './osm'
import { VALIDADE_MS, gravarCache, lerCache } from './cacheFornecedores'

const respostas: Respostas = {
  tipo: 'aniversario',
  data: '2026-12-20',
  adultos: 30,
  criancas: 5,
  duracao: 4,
  alcool: true,
  local: { modo: 'sugestoes', endereco: 'Rua Voluntários da Pátria, Botafogo, Rio de Janeiro', espaco: 'salao' },
  orcamento: 3000,
}

describe('compartilhar', () => {
  it('codifica e decodifica as mesmas respostas, com acentos', () => {
    expect(decodificarRespostas(`#${codificarRespostas(respostas)}`)).toEqual(respostas)
  })

  it('recusa fragmentos inválidos ou adulterados', () => {
    expect(decodificarRespostas('')).toBeNull()
    expect(decodificarRespostas('#isso não é base64')).toBeNull()
    expect(decodificarRespostas(`#${btoa('{"tipo":"invasao"}')}`)).toBeNull()
    expect(decodificarRespostas(`#${'a'.repeat(5000)}`)).toBeNull()
  })
})

describe('armazenamento', () => {
  beforeEach(() => localStorage.clear())

  it('salva, lê e apaga um plano', () => {
    const plano = criarPlano(respostas)
    expect(salvarPlano(plano)).toBe(true)
    expect(lerPlano(plano.id)?.respostas).toEqual(respostas)
    expect(apagarPlano(plano.id)).toBe(true)
    expect(lerPlano(plano.id)).toBeNull()
  })

  it('ignora dados corrompidos sem quebrar', () => {
    localStorage.setItem('festejo:planos:v1', '{isso não é json')
    expect(listarPlanos()).toEqual([])
    localStorage.setItem('festejo:planos:v1', JSON.stringify([{ id: 'x' }, criarPlano(respostas)]))
    expect(listarPlanos()).toHaveLength(1)
  })

  it('guarda o rascunho do passo a passo', () => {
    salvarRascunho({ passo: 2, dados: { tipo: 'churrasco' } })
    expect(lerRascunho()).toEqual({ passo: 2, dados: { tipo: 'churrasco' } })
  })
})

describe('osm', () => {
  const centro = { lat: -22.951, lon: -43.185 }
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('monta a consulta só com locais que têm nome, dentro do raio', () => {
    const q = montarConsultaOverpass(centro, 3000, ['acougues'])
    expect(q).toContain('nwr["shop"="butcher"]["name"](around:3000,-22.951000,-43.185000);')
  })

  it('interpreta a resposta, remove duplicados e ordena pela distância', () => {
    const json = {
      elements: [
        { type: 'node', id: 1, lat: -22.96, lon: -43.185, tags: { name: 'Açougue Longe', shop: 'butcher' } },
        { type: 'way', id: 2, center: { lat: -22.952, lon: -43.185 }, tags: { name: 'Açougue Perto', shop: 'butcher', website: 'javascript:alert(1)' } },
        { type: 'node', id: 3, lat: -22.952, lon: -43.185, tags: { name: 'açougue perto', shop: 'butcher' } },
        { type: 'node', id: 4, lat: -22.952, lon: -43.185, tags: { shop: 'butcher' } },
      ],
    }
    const lista = interpretarOverpass(json, centro)
    expect(lista.map((f) => f.nome)).toEqual(['Açougue Perto', 'Açougue Longe'])
    expect(lista[0]?.site).toBeUndefined()
    expect(lista[0]?.distanciaM).toBeLessThan(lista[1]!.distanciaM)
  })

  it('calcula distâncias em metros', () => {
    expect(Math.round(distanciaMetros({ lat: 0, lon: 0 }, { lat: 0, lon: 1 }) / 1000)).toBe(111)
  })

  it('tenta o espelho seguinte quando um servidor falha ou devolve HTML', async () => {
    const ok = { elements: [{ type: 'node', id: 9, lat: -22.952, lon: -43.185, tags: { name: 'Açougue Bom', shop: 'butcher' } }] }
    const falso = vi
      .fn()
      .mockResolvedValueOnce(new Response('Bad Gateway', { status: 502 }))
      .mockResolvedValueOnce(new Response('<html>ocupado</html>', { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(ok), { status: 200 }))
    vi.stubGlobal('fetch', falso)
    const lista = await buscarFornecedores(centro, ['acougues'], 3000)
    expect(lista.map((f) => f.nome)).toEqual(['Açougue Bom'])
    expect(falso.mock.calls.map((c) => c[0])).toEqual([...SERVIDORES_OVERPASS])
    vi.unstubAllGlobals()
  })

  const lugar = (extra: object) => ({ osm_type: 'node', osm_id: 5, lat: '-22.952', lon: '-43.185', category: 'shop', type: 'butcher', name: 'Casa de Carnes', ...extra })

  it('interpreta o Nominatim: usa endereço e telefone, descarta o que passa do raio ou não tem nome', () => {
    const json = [
      lugar({ extratags: { phone: '+55 21 5555-0000', website: 'javascript:x' }, address: { road: 'Rua A', house_number: '10', suburb: 'Botafogo' } }),
      lugar({ osm_id: 6, name: 'Longe', lat: '-22.99', lon: '-43.185' }),
      lugar({ osm_id: 7, name: '' }),
      { lixo: true },
    ]
    const lista = interpretarNominatim(json, centro, 3000)
    expect(lista).toHaveLength(1)
    expect(lista[0]).toMatchObject({ id: 'node/5', nome: 'Casa de Carnes', categoria: 'acougues', endereco: 'Rua A, 10 · Botafogo', telefone: '+55 21 5555-0000' })
    expect(lista[0]?.site).toBeUndefined()
    expect(() => interpretarNominatim({ erro: 1 }, centro, 3000)).toThrow(ErroMapa)
  })

  it('usa o Nominatim quando todos os espelhos do Overpass falham, e guarda no cache', async () => {
    const falso = vi.fn(async (url: string | URL | Request) =>
      String(url).includes('nominatim') ? new Response(JSON.stringify([lugar({})]), { status: 200 }) : new Response('Too Many Requests', { status: 429 }),
    )
    vi.stubGlobal('fetch', falso)
    const lista = await buscarFornecedores(centro, ['acougues'], 3000)
    expect(lista.map((f) => f.nome)).toEqual(['Casa de Carnes'])
    expect(falso).toHaveBeenCalledTimes(SERVIDORES_OVERPASS.length + 1)
    // segunda busca: vem do cache, sem rede
    falso.mockClear()
    expect((await buscarFornecedores(centro, ['acougues'], 3000)).map((f) => f.nome)).toEqual(['Casa de Carnes'])
    expect(falso).not.toHaveBeenCalled()
  })

  it('cache: expira, ignora dado corrompido e não guarda lista vazia', () => {
    const chave = chaveDeBusca(centro, ['acougues'], 3000)
    const f = { id: 'node/1', nome: 'X', categoria: 'acougues' as const, lat: 0, lon: 0, distanciaM: 10 }
    gravarCache(chave, [f], 1_000)
    expect(lerCache(chave, 1_000 + VALIDADE_MS - 1)).toEqual([f])
    expect(lerCache(chave, 1_000 + VALIDADE_MS + 1)).toBeNull()
    gravarCache(chave, [], 2_000)
    expect(lerCache(chave, 2_000)).toBeNull()
    localStorage.setItem(`festejo:fornecedores:v1:${chave}`, '{quebrado')
    expect(lerCache(chave)).toBeNull()
    localStorage.setItem(`festejo:fornecedores:v1:${chave}`, JSON.stringify({ salvoEm: Date.now(), lista: [{ id: 1 }] }))
    expect(lerCache(chave)).toBeNull()
  })

  it('avisa com ErroMapa quando Overpass e Nominatim falham', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('Gateway Timeout', { status: 504 })))
    await expect(buscarFornecedores(centro, ['acougues'], 3000)).rejects.toBeInstanceOf(ErroMapa)
    vi.unstubAllGlobals()
  })
})

describe('agente', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('não envia endereço nem data para a IA', () => {
    const pedido = montarPedido(respostas)
    expect(JSON.stringify(pedido)).not.toContain('Botafogo')
    expect(JSON.stringify(pedido)).not.toContain('2026')
    expect(pedido.convidados).toBe(35)
  })

  it('usa as ideias prontas quando o worker não está configurado', async () => {
    vi.stubEnv('VITE_AGENTE_URL', '')
    const r = await pedirDecoracao(respostas)
    expect(r).toEqual({ ideias: IDEIAS_RESERVA.aniversario, origem: 'reserva' })
  })

  it('só usa worker em localhost quando a página também é local', () => {
    vi.stubEnv('VITE_AGENTE_URL', 'http://localhost:8787')
    vi.stubGlobal('location', { hostname: 'festejo.vercel.app' })
    expect(urlDoAgente()).toBeNull()
    vi.stubGlobal('location', { hostname: 'localhost' })
    expect(urlDoAgente()).toBe('http://localhost:8787')
  })

  it('aceita worker em https de qualquer página e recusa http remoto', () => {
    vi.stubGlobal('location', { hostname: 'festejo.vercel.app' })
    vi.stubEnv('VITE_AGENTE_URL', 'https://agente.exemplo.com/')
    expect(urlDoAgente()).toBe('https://agente.exemplo.com')
    vi.stubEnv('VITE_AGENTE_URL', 'http://agente.exemplo.com')
    expect(urlDoAgente()).toBeNull()
  })

  it('usa as ideias prontas quando a IA devolve algo fora do formato', async () => {
    vi.stubEnv('VITE_AGENTE_URL', 'http://localhost:8787')
    vi.stubGlobal('location', { hostname: 'localhost' })
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ideias: [{ titulo: 'x' }] }), { status: 200 })))
    expect((await pedirDecoracao(respostas)).origem).toBe('reserva')
  })

  it('aceita ideias válidas da IA', async () => {
    vi.stubEnv('VITE_AGENTE_URL', 'http://localhost:8787')
    vi.stubGlobal('location', { hostname: 'localhost' })
    const ideias = IDEIAS_RESERVA.churrasco.slice(0, 3)
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ideias }), { status: 200 })))
    expect(await pedirDecoracao(respostas)).toEqual({ ideias, origem: 'ia' })
  })
})
