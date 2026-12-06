"""Gera compositions/legendas.html a partir dos textos da narração e dos tempos da transcrição.

Uso (dentro de video/): python narracao/gerar_legendas.py

Os tempos de cada palavra vêm de `npx hyperframes transcribe assets/voz/<trecho>.wav --model small --language pt`,
copiados para narracao/tempos/<trecho>.json. O texto da legenda é o do roteiro (a transcrição erra grafias como
"Fez Tejo"), e cada grupo aponta para a primeira e a última palavra dele na transcrição, por posição.
Se um trecho de voz mudar, transcreva de novo, confira os índices abaixo e rode este script.
"""
import json
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent

# (início do trecho no filme, em segundos; arquivo de tempos; grupos: (texto, 1ª palavra, última palavra))
NARRACAO = [
    (0.5, '1-convite', [('Sábado tem churrasco,', 0, 2), ('e 40 pessoas já confirmaram.', 3, 7)]),
    (5.3, '2-problema', [('Aí vem a dúvida:', 0, 3), ('quanto comprar,', 4, 5), ('onde comprar', 6, 7),
                         ('e quanto vai custar?', 8, 11), ('Dez abas abertas,', 12, 14),
                         ('e a conta continua no chute.', 15, 20)]),
    (14.6, '3-virada', [('Com o Festejo,', 0, 2), ('a sua festa fica planejada', 3, 7),
                        ('em poucos minutos,', 8, 10), ('sem cadastro.', 11, 12)]),
    (20.5, '4a-tipo', [('São só quatro perguntas.', 0, 3), ('Que festa vai ser?', 4, 7)]),
    (23.9, '4b-convidados', [('Quantas pessoas vêm?', 0, 2)]),
    (27.7, '4c-local', [('Onde vai ser?', 0, 2)]),
    (31.3, '4d-orcamento', [('E quanto você quer gastar?', 0, 3)]),  # "Equanto" veio como uma palavra só
    (33.0, '4e-estimativa', [('E o site já mostra', 0, 3), ('quanto uma festa assim costuma custar.', 4, 9)]),
    (38.3, '5-plano', [('E pronto:', 0, 0), ('sai o plano completo.', 1, 3), ('13 quilos e meio de carne,', 4, 9),
                       ('136 latas,', 10, 11), ('o orçamento por categoria,', 12, 15), ('ideias de decoração', 16, 18),
                       ('e um checklist', 19, 21), ('até o dia da festa.', 22, 26)]),
    (53.5, '6-final', [('Tudo num plano só.', 0, 3), ('Festejo: já está no ar.', 4, 9)]),
]
# Palavras cujo fim na transcrição inclui a pausa seguinte: (trecho, índice) -> fim máximo no trecho.
FIM_MAXIMO = {('2-problema', 11): 4.95}


def montar_grupos():
    grupos = []
    for inicio, trecho, lista in NARRACAO:
        dados = json.loads((RAIZ / 'narracao' / 'tempos' / f'{trecho}.json').read_text(encoding='utf-8'))
        palavras = dados if isinstance(dados, list) else dados['words']
        for texto, primeira, ultima in lista:
            if ultima >= len(palavras):
                raise SystemExit(f'{trecho}: o grupo "{texto}" pede a palavra {ultima}, mas só há {len(palavras)}.')
            fim = min(palavras[ultima]['end'], FIM_MAXIMO.get((trecho, ultima), float('inf')))
            # Abre um pouco antes da primeira palavra e fecha um pouco depois da última.
            grupos.append([texto, round(inicio + palavras[primeira]['start'] - 0.05, 2), round(inicio + fim + 0.12, 2)])
    # Um grupo visível por vez: nenhum invade o próximo.
    for atual, proximo in zip(grupos, grupos[1:]):
        atual[2] = min(atual[2], round(proximo[1] - 0.02, 2))
        if atual[2] <= atual[1]:
            raise SystemExit(f'Grupo sem tempo de tela: {atual}')
    return grupos


def main():
    grupos = montar_grupos()
    divs = '\n'.join(
        f'    <p class="lg-grupo" id="lg-{i + 1}" data-layout-allow-overlap data-layout-allow-occlusion><span>{texto}</span></p>'
        for i, (texto, _, _) in enumerate(grupos)
    )
    tempos = json.dumps([[entra, sai] for _, entra, sai in grupos])
    html = f'''<template>
  <style>
    #root {{
      position: absolute;
      inset: 0;
      pointer-events: none;
    }}
    /* Faixa de largura total centralizada pelo texto (nunca translateX, que corta nas bordas). */
    .lg-grupo {{
      position: absolute;
      left: 0;
      right: 0;
      bottom: 80px;
      text-align: center;
      opacity: 0;
      visibility: hidden;
      overflow: visible;
    }}
    /* Pílula marinho do tamanho do texto: lê sobre fundo claro e sobre o marinho do plano. */
    .lg-grupo span {{
      display: inline-block;
      max-width: 1500px;
      padding: 10px 30px 14px;
      border-radius: 22px;
      background: rgb(15 27 61 / 0.9);
      box-shadow: 0 0 0 2px rgb(255 255 255 / 0.16);
      color: var(--branco);
      font-family: var(--fonte-texto);
      font-weight: 600;
      font-size: 48px;
      line-height: 1.2;
    }}
  </style>
  <!-- Gerado por narracao/gerar_legendas.py: edite lá, não aqui. -->
  <div id="root" data-composition-id="legendas" data-width="1920" data-height="1080">
{divs}
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
      // [entra, sai] de cada grupo, em segundos do filme; um grupo visível por vez.
      const TEMPOS = {tempos};
      TEMPOS.forEach(([entra, sai], i) => {{
        const g = `#lg-${{i + 1}}`;
        tl.set(g, {{ visibility: "visible" }}, entra);
        tl.fromTo(g, {{ opacity: 0, y: 10 }}, {{ opacity: 1, y: 0, duration: 0.16, ease: "power2.out" }}, entra);
        tl.to(g, {{ opacity: 0, duration: 0.12, ease: "power2.in" }}, sai - 0.12);
        tl.set(g, {{ opacity: 0, visibility: "hidden" }}, sai);
      }});
      window.__timelines["legendas"] = tl;
    }})();
  </script>
</template>
'''
    (RAIZ / 'compositions' / 'legendas.html').write_text(html, encoding='utf-8', newline='\n')
    print(f'{len(grupos)} grupos gravados em compositions/legendas.html')


if __name__ == '__main__':
    main()
