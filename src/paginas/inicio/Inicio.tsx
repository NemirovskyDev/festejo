import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Faisca } from '../../componentes/Faisca'
import { Icone, type NomeIcone } from '../../componentes/Icone'
import { PreviaAoVivo } from './PreviaAoVivo'
import { TextoDividido } from '../../componentes/TextoDividido'
import { NOME_TIPO, TIPOS_FESTA } from '../../dominio/constantes'
import { useTitulo } from '../../utilitarios/useTitulo'
import './Inicio.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const PASSOS = [
  { titulo: 'Escolha o tipo de festa.', texto: 'Aniversário, churrasco, casamento, 15 anos e outras.' },
  { titulo: 'Diga quantas pessoas vêm.', texto: 'Adultos e crianças, e quanto tempo a festa dura.' },
  { titulo: 'Informe o local, ou peça sugestões.', texto: 'Tem um lugar em mente? Ótimo. Não tem? A gente busca perto de você.' },
  { titulo: 'Defina quanto quer gastar.', texto: 'O plano divide o valor entre comida, local, decoração e extras.' },
]

const RECURSOS: { icone: NomeIcone; titulo: string; texto: string }[] = [
  { icone: 'prato', titulo: 'Comida e bebida na medida', texto: 'Quantidades calculadas para o tipo de festa e para quem vem. Sem faltar nem sobrar.' },
  { icone: 'carteira', titulo: 'Orçamento dividido', texto: 'Quanto vai para cada parte, e onde dá para economizar.' },
  { icone: 'balao', titulo: 'Ideias de decoração', texto: 'Sugestões que combinam com o tipo de festa e com o espaço.' },
  { icone: 'mapa', titulo: 'Locais e fornecedores perto de você', texto: 'Salões, buffets, açougues, confeitarias e lojas de festa reais da sua região.' },
  { icone: 'lista', titulo: 'Checklist com prazos', texto: 'O que fazer e quando, para nada ficar para a última hora.' },
]

const PERGUNTAS = [
  {
    p: 'Como vocês calculam as quantidades?',
    r: 'Com médias de consumo por pessoa, ajustadas pelo tipo de festa, pela duração e pelo número de crianças, mais 10% de margem. São estimativas para você comprar com segurança, não regras fixas.',
  },
  {
    p: 'Os fornecedores são reais?',
    r: 'Sim. A busca usa o OpenStreetMap, um mapa aberto e colaborativo. Confirme horários e preços direto com cada lugar.',
  },
  {
    p: 'Preciso criar conta?',
    r: 'Não. Seu plano fica salvo neste navegador, e você pode compartilhar por link ou salvar em PDF.',
  },
  { p: 'Funciona fora do Rio?', r: 'Funciona em todo o Brasil.' },
  {
    p: 'Onde entra a inteligência artificial?',
    r: 'Nas ideias de decoração. Os números (quantidades e orçamento) vêm de fórmulas, para serem sempre os mesmos.',
  },
]

export function Inicio() {
  useTitulo('Festejo · Sua festa planejada em poucos minutos')
  const raiz = useRef<HTMLDivElement>(null)

  // Revela as seções ao rolar. O conteúdo já está visível no HTML; o GSAP só adiciona o movimento.
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('.revelar').forEach((el) => {
        gsap.from(el.children, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.08,
          // 95%: o que já aparece na borda de baixo da primeira tela (ex.: título de "Como funciona" em 1440×900)
          // anima ao abrir, em vez de deixar uma faixa vazia até a primeira rolagem.
          scrollTrigger: { trigger: el, start: 'top 95%', once: true },
        })
      })
    },
    { scope: raiz },
  )

  return (
    <div ref={raiz}>
      <section className="heroi" aria-labelledby="titulo-heroi">
        <div className="conteiner heroi__grade">
          <div className="heroi__texto">
            <TextoDividido id="titulo-heroi" texto="Sua festa planejada em poucos minutos" className="heroi__titulo" />
            <p className="heroi__sub">Quanto comprar, onde fazer, quem contratar e quanto gastar. Tudo num plano só.</p>
            <div className="heroi__acoes">
              <Link to="/planejar" className="botao botao--principal">
                Planejar minha festa
                <Icone nome="seta" tamanho={18} />
              </Link>
              <Link to="/plano/exemplo" className="heroi__link">
                Ver um plano de exemplo
              </Link>
            </div>
          </div>
          <PreviaAoVivo />
        </div>
      </section>

      <section id="como-funciona" className="secao" aria-labelledby="titulo-como">
        <div className="conteiner">
          <div className="secao__cabeca revelar">
            <h2 id="titulo-como">Quatro perguntas e o plano sai pronto</h2>
          </div>
          <ol className="passos-inicio revelar">
            {PASSOS.map((p, i) => (
              <li key={p.titulo}>
                <span className="passos-inicio__numero numero">{i + 1}</span>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="secao secao--suave" aria-labelledby="titulo-recursos">
        <div className="conteiner">
          <div className="secao__cabeca revelar">
            <h2 id="titulo-recursos">Tudo o que você ia procurar em cinco sites diferentes</h2>
          </div>
          <ul className="recursos revelar">
            {RECURSOS.map((r) => (
              <li key={r.titulo} className="recurso">
                <span className="recurso__icone">
                  <Icone nome={r.icone} tamanho={22} />
                </span>
                <h3>{r.titulo}</h3>
                <p>{r.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="secao" aria-labelledby="titulo-tipos">
        <div className="conteiner">
          <div className="secao__cabeca revelar">
            <h2 id="titulo-tipos">Escolha a sua e comece por ela</h2>
          </div>
          <ul className="tipos revelar">
            {TIPOS_FESTA.map((t) => (
              <li key={t}>
                <Link to={`/planejar?tipo=${t}`} className="tipo">
                  {NOME_TIPO[t]}
                  <Icone nome="seta" tamanho={16} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="secao secao--suave" aria-labelledby="titulo-faq">
        <div className="conteiner faq">
          <div className="secao__cabeca revelar">
            <h2 id="titulo-faq">Ficou alguma dúvida?</h2>
          </div>
          <div className="faq__lista revelar">
            {PERGUNTAS.map((q) => (
              <details key={q.p} className="faq__item">
                <summary>
                  {q.p}
                  <Icone nome="mais" tamanho={22} className="faq__icone" />
                </summary>
                <p>{q.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="chamada sobre-escuro" aria-labelledby="titulo-chamada">
        <div className="conteiner chamada__linha revelar">
          <h2 id="titulo-chamada">Bora tirar essa festa do papel?</h2>
          <Faisca forma="estrela" quantidade={12}>
            <Link to="/planejar" className="botao botao--principal">
              Planejar minha festa
              <Icone nome="seta" tamanho={18} />
            </Link>
          </Faisca>
        </div>
      </section>
    </div>
  )
}
