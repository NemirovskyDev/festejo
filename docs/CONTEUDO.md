# Festejo: estrutura e textos

Fase 5 do `/site-premium`. Textos revisados com `design:ux-copy`: claros, verbo primeiro nos botões, tom de amigo que entende de festa e sem promessas que o produto não cumpre.

Regra de verdade: o site não tem depoimentos, números de uso nem parceiros. Nada disso aparece. Todo exemplo de plano é marcado como "Exemplo".

---

## Mapa do site

| Rota | Página | Papel |
|---|---|---|
| `/` | Início | Convencer e levar ao passo a passo |
| `/planejar` | Passo a passo (4 etapas) | Coletar as respostas |
| `/plano/:id` | Painel do plano | Entregar o plano completo |
| `/meus-planos` | Planos salvos | Retomar planos guardados no navegador |

Navegação fixa no topo: **Festejo** (logo) · Como funciona · Meus planos · botão **Planejar minha festa**.

---

## 1. Início (`/`)

### 1.1 Herói
- **Título:** Sua festa planejada em poucos minutos
- **Subtítulo:** Quanto comprar, onde fazer, quem contratar e quanto gastar. Tudo num plano só.
- **Botão principal:** Planejar minha festa
- **Link secundário:** Ver um plano de exemplo
- **Ao lado:** cartão do plano de exemplo, marcado como "Exemplo": churrasco para 40 pessoas em Botafogo, RJ, R$ 2.380 estimados, 16 kg de carne, 90 latas, 24 L de refrigerante, 3 açougues perto e checklist com 12 itens. Os números vão sair das fórmulas reais do site.
- **Prévia ao vivo (como ficou no site):** o cartão virou uma prévia editável. Título "Faça um teste", selo "Prévia", campos de tipo de festa e convidados, total estimado em R$ e três quantidades calculadas pelas fórmulas reais, e o botão "Montar o plano completo", que leva ao passo a passo com as escolhas preenchidas.
- **Sem sobretítulos:** as seções não levam rótulo em maiúsculas acima do título (revisão de acabamento de 2026-12-06).

> Troquei "em 2 minutos" por "em poucos minutos": é uma promessa que dá para cumprir sem precisar cronometrar.

### 1.2 Como funciona (4 passos)
1. **Escolha o tipo de festa.** Aniversário, churrasco, casamento, 15 anos e outras.
2. **Diga quantas pessoas vêm.** Adultos e crianças, e quanto tempo dura.
3. **Informe o local, ou peça sugestões.** Tem um lugar em mente? Ótimo. Não tem? A gente busca perto de você.
4. **Defina quanto quer gastar.** O plano divide o valor entre comida, local, decoração e extras.

### 1.3 O que vem no seu plano
- **Comida e bebida na medida.** Quantidades calculadas para o tipo de festa e para quem vem. Sem faltar nem sobrar.
- **Orçamento dividido.** Quanto vai para cada parte, e onde dá para economizar.
- **Ideias de decoração.** Sugestões que combinam com o tema e com o espaço.
- **Locais e fornecedores perto de você.** Buffets, salões, açougues, confeitarias e lojas de festa reais da sua região.
- **Checklist com prazos.** O que fazer e quando, para nada ficar para a última hora.

### 1.4 Para qualquer festa
Faixa com os tipos de festa, cada um levando direto ao passo a passo com o tipo já escolhido: Aniversário · Churrasco · Festa infantil · Casamento · 15 anos · Chá de bebê · Confraternização · Outra festa.

### 1.5 Perguntas frequentes
- **Como vocês calculam as quantidades?** Com médias de consumo por pessoa, ajustadas pelo tipo de festa, pela duração e pelo número de crianças. São estimativas para você comprar com segurança, não regras fixas.
- **Os fornecedores são reais?** Sim. A busca usa o OpenStreetMap, um mapa aberto e colaborativo. Confirme horários e preços direto com cada lugar.
- **Preciso criar conta?** Não. Seu plano fica salvo neste navegador, e você pode compartilhá-lo por link ou baixar em PDF.
- **Funciona fora do Rio?** Funciona em todo o Brasil.
- **Onde entra a inteligência artificial?** Nas ideias de decoração e nas dicas do plano. Os números (quantidades e orçamento) vêm de fórmulas, para serem sempre os mesmos.

### 1.6 Chamada final
- **Título:** Bora tirar essa festa do papel?
- **Botão:** Planejar minha festa

### 1.7 Rodapé
Festejo · © 2026 · Dados de mapa © colaboradores do OpenStreetMap. (Decisão de 2026-12-05: não mencionar que é projeto acadêmico.)

---

## 2. Passo a passo (`/planejar`)

Barra de progresso no topo: **Tipo · Convidados · Local · Orçamento**, com "Passo X de 4". Botões **Voltar** e **Continuar** em todas as etapas. As respostas são guardadas a cada passo, então recarregar a página não apaga nada.

### Passo 1: Tipo
- **Pergunta:** Que festa você vai dar?
- **Opções (cartões):** Aniversário · Churrasco · Festa infantil · Casamento · 15 anos · Chá de bebê · Confraternização · Outra festa
- **Campo opcional:** Data da festa (serve para montar os prazos do checklist).
- **Erro:** Escolha o tipo de festa para continuar.

### Passo 2: Convidados
- **Pergunta:** Quantas pessoas vêm?
- **Campos:** Adultos (número) · Crianças até 12 anos (número) · Duração (3 h, 4 h, 5 h ou 6 h ou mais)
- **Ajuda:** Crianças comem menos, e isso muda o cálculo.
- **Erros:** "Informe pelo menos 1 convidado." / "Use um número entre 1 e 9.999.999." (não há limite de convidados; esse é só o tamanho do campo)

### Passo 3: Local
- **Pergunta:** Onde vai ser?
- **Duas escolhas:**
  - **Já tenho o local:** campo "Endereço ou bairro" (exemplo no campo: Rua Voluntários da Pátria, Botafogo, Rio de Janeiro).
  - **Quero sugestões:** campo "Cidade ou bairro" mais o tipo de espaço (Salão de festas · Área externa · Restaurante ou bar · Em casa).
- **Ajuda:** Usamos o endereço só para buscar fornecedores perto. Ele não sai do seu navegador, a não ser para a busca no mapa.
- **Erro:** Não encontramos esse endereço. Tente com o bairro e a cidade.

### Passo 4: Orçamento
- **Pergunta:** Quanto você quer gastar?
- **Campo:** Valor total em R$ (opcional) · ou "Ainda não sei, me dá uma estimativa".
- **Ajuda:** Se você não informar, o plano mostra quanto uma festa assim costuma custar.
- **Botão final:** Montar meu plano
- **Carregando:** Montando seu plano… calculando quantidades, buscando fornecedores perto e separando ideias de decoração.

---

## 3. Painel do plano (`/plano/:id`)

### Cabeçalho
- **Título:** Seu churrasco para 40 pessoas (gerado a partir das respostas)
- **Selo:** "Exemplo" no plano de exemplo e "Plano compartilhado" quando aberto por link; plano salvo não tem selo.
- **Linha de apoio:** Botafogo, RJ · 4 horas · sábado, 20/12
- **Ações:** Editar respostas · Compartilhar link · Baixar PDF
- **Aviso de salvamento:** Plano salvo neste navegador.

### Resumo (faixa de números)
Orçamento estimado · Convidados · Itens no checklist · Fornecedores perto

### Seções
1. **Comida e bebida:** tabela com item, quantidade e custo estimado, agrupada em Comida · Bebida · Descartáveis e gelo. Nota: "Estimativas com margem de segurança de 10%."
2. **Orçamento:** barras com a divisão (comida, bebida, local, decoração, extras). Se o valor informado não bastar: "Seu orçamento está R$ 320 abaixo do estimado. Veja onde dá para economizar." seguido das dicas.
3. **Decoração:** de 3 a 5 ideias da IA, com materiais e uma faixa de custo. Se a IA não responder: entram as ideias prontas para aquele tipo de festa, sem nenhum aviso de erro para o usuário.
4. **Locais e fornecedores:** mapa mais lista com nome, categoria, distância e link "Ver no mapa". Filtros: Tudo · Buffets · Salões · Açougues · Confeitarias · Lojas de festa.
   - **Vazio:** Não achamos fornecedores dessa categoria perto. Tente ampliar a distância.
   - **Erro:** O mapa não respondeu agora. Tente de novo em alguns segundos. (botão: Tentar de novo)
5. **Checklist:** itens agrupados por prazo (1 mês antes · 2 semanas antes · 1 semana antes · Na véspera · No dia), com caixas que ficam marcadas. Contador: "5 de 12 feitos".

---

## 4. Meus planos (`/meus-planos`)
- **Título:** Seus planos
- **Cartões:** nome da festa, data, número de convidados e progresso do checklist. Ações: Abrir · Apagar (pede confirmação: "Apagar o plano do churrasco? Isso não pode ser desfeito." com os botões **Apagar plano** e **Manter**).
- **Vazio:** Nenhum plano por aqui ainda. Planeje sua primeira festa e ela fica salva neste navegador. (botão: Planejar minha festa)

---

## Termos fixos (usar sempre igual)
- "plano", e nunca "projeto" ou "evento"
- "passo a passo" para o fluxo, e "passo" para cada etapa
- "fornecedores" engloba locais, buffets e lojas
- "convidados" para as pessoas
