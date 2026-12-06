import { config, z } from 'zod'
import type { TipoFesta } from './constantes'

// Antes de criar qualquer schema: o zod decide na construção se compila com new Function (ver tipos.ts).
config({ jitless: true })

/** Ideia de decoração. O mesmo formato serve para a IA (validado) e para a reserva por regras. */
export const IdeiaSchema = z.object({
  titulo: z.string().trim().min(3).max(60),
  descricao: z.string().trim().min(10).max(240),
  materiais: z.array(z.string().trim().min(2).max(60)).min(1).max(6),
  custoMin: z.number().int().min(0).max(200_000),
  custoMax: z.number().int().min(0).max(200_000),
}).refine((i) => i.custoMax >= i.custoMin, { message: 'Faixa de custo invertida.', path: ['custoMax'] })

export type Ideia = z.infer<typeof IdeiaSchema>

export const IdeiasSchema = z.array(IdeiaSchema).min(3).max(5)

/** Ideias prontas por tipo de festa. Entram quando a IA não responde, sem aviso de erro para quem usa. */
export const IDEIAS_RESERVA: Record<TipoFesta, Ideia[]> = {
  churrasco: [
    { titulo: 'Varal de luzes', descricao: 'Fios de luz quente atravessando a área da churrasqueira deixam o fim de tarde aconchegante.', materiais: ['Cordão de luz de 10 m', 'Ganchos adesivos'], custoMin: 60, custoMax: 150 },
    { titulo: 'Mesa rústica', descricao: 'Toalha xadrez, potes de vidro com talheres e plantas pequenas no centro da mesa.', materiais: ['Toalha xadrez', 'Potes de vidro', 'Vasinhos de temperos'], custoMin: 80, custoMax: 200 },
    { titulo: 'Plaquinhas das carnes', descricao: 'Plaquinhas de madeira ou de giz indicando cada corte e o ponto da carne.', materiais: ['Plaquinhas de madeira', 'Caneta de giz líquido'], custoMin: 30, custoMax: 80 },
    { titulo: 'Bar de bebidas no balde', descricao: 'Baldes de alumínio com gelo e uma placa escrita "Sirva-se".', materiais: ['Baldes de alumínio', 'Placa de giz'], custoMin: 60, custoMax: 160 },
  ],
  aniversario: [
    { titulo: 'Painel de balões', descricao: 'Arco orgânico de balões em duas ou três cores atrás da mesa do bolo, ótimo para fotos.', materiais: ['Balões em 3 tamanhos', 'Fita para arco', 'Bomba de ar'], custoMin: 120, custoMax: 350 },
    { titulo: 'Mesa do bolo com bandejas', descricao: 'Bandejas em alturas diferentes para bolo e docinhos, com toalha lisa na cor da festa.', materiais: ['Boleira', 'Bandejas', 'Toalha lisa'], custoMin: 100, custoMax: 300 },
    { titulo: 'Varal de fotos', descricao: 'Fotos impressas do aniversariante penduradas com prendedores ao longo de um barbante.', materiais: ['Fotos impressas', 'Barbante', 'Prendedores'], custoMin: 40, custoMax: 120 },
    { titulo: 'Centros de mesa com flores', descricao: 'Garrafas ou copos com flores do campo em cada mesa.', materiais: ['Flores do campo', 'Garrafas de vidro'], custoMin: 80, custoMax: 250 },
  ],
  infantil: [
    { titulo: 'Tema com painel redondo', descricao: 'Painel redondo com o tema escolhido, balões nas cores do tema e um tapete na frente da mesa.', materiais: ['Painel redondo', 'Capa sublimada', 'Balões'], custoMin: 200, custoMax: 500 },
    { titulo: 'Cantinho de atividades', descricao: 'Mesa baixa com folhas para colorir, giz de cera e adesivos do tema.', materiais: ['Mesa infantil', 'Folhas para colorir', 'Giz de cera'], custoMin: 60, custoMax: 150 },
    { titulo: 'Lembrancinhas na mesa', descricao: 'Saquinhos personalizados com o nome de cada criança, já na saída da festa.', materiais: ['Saquinhos', 'Etiquetas', 'Guloseimas'], custoMin: 100, custoMax: 300 },
    { titulo: 'Bandeirolas coloridas', descricao: 'Bandeirolas de tecido ou papel cruzando o teto do espaço.', materiais: ['Bandeirolas', 'Fita adesiva'], custoMin: 40, custoMax: 100 },
  ],
  casamento: [
    { titulo: 'Arranjos altos e baixos', descricao: 'Alternar arranjos altos e baixos nas mesas mantém a conversa livre e dá ritmo ao salão.', materiais: ['Flores da estação', 'Vasos altos', 'Vasos baixos'], custoMin: 1500, custoMax: 6000 },
    { titulo: 'Iluminação cênica', descricao: 'Luz âmbar indireta e velas nas mesas criam clima intimista sem gastar com flores extras.', materiais: ['Refletores âmbar', 'Velas de LED'], custoMin: 800, custoMax: 3000 },
    { titulo: 'Painel para fotos', descricao: 'Painel de folhagens com as iniciais do casal para as fotos dos convidados.', materiais: ['Painel de folhagens', 'Letreiro'], custoMin: 600, custoMax: 2000 },
    { titulo: 'Mesa de doces em camadas', descricao: 'Doces em bandejas de alturas diferentes, com o bolo no centro.', materiais: ['Bandejas', 'Boleira alta', 'Toalha'], custoMin: 400, custoMax: 1500 },
  ],
  quinze: [
    { titulo: 'Entrada com corredor de luz', descricao: 'Corredor marcado por luzes no chão para a entrada da aniversariante.', materiais: ['Luzes de chão', 'Tapete'], custoMin: 400, custoMax: 1500 },
    { titulo: 'Letreiro neon', descricao: 'Letreiro neon com o nome ou uma frase da aniversariante, ótimo para fotos.', materiais: ['Letreiro neon'], custoMin: 300, custoMax: 900 },
    { titulo: 'Pista com balões metalizados', descricao: 'Balões metalizados nas cores da festa em volta da pista de dança.', materiais: ['Balões metalizados', 'Estrutura de arco'], custoMin: 400, custoMax: 1200 },
    { titulo: 'Mesa principal temática', descricao: 'Mesa do bolo com flores, velas e a paleta escolhida pela aniversariante.', materiais: ['Flores', 'Velas', 'Toalha'], custoMin: 500, custoMax: 2000 },
  ],
  cha_bebe: [
    { titulo: 'Varal de roupinhas', descricao: 'Roupinhas de bebê penduradas num varal acima da mesa principal.', materiais: ['Roupinhas', 'Barbante', 'Prendedores'], custoMin: 40, custoMax: 120 },
    { titulo: 'Balões em tons suaves', descricao: 'Arco de balões em tons pastel atrás da mesa.', materiais: ['Balões pastel', 'Fita para arco'], custoMin: 100, custoMax: 280 },
    { titulo: 'Mural de palpites', descricao: 'Quadro para os convidados escreverem palpites de nome, peso e data.', materiais: ['Quadro', 'Canetas', 'Cartões'], custoMin: 40, custoMax: 100 },
  ],
  confraternizacao: [
    { titulo: 'Mesa compartilhada', descricao: 'Uma mesa longa com toalha neutra e velas para todos se sentarem juntos.', materiais: ['Toalha longa', 'Velas'], custoMin: 80, custoMax: 200 },
    { titulo: 'Cantinho de fotos', descricao: 'Fundo simples com plaquinhas divertidas para fotos da equipe.', materiais: ['Tecido de fundo', 'Plaquinhas'], custoMin: 60, custoMax: 180 },
    { titulo: 'Luzes de fio', descricao: 'Cordões de luz quente deixam o ambiente acolhedor com pouco gasto.', materiais: ['Cordão de luz'], custoMin: 50, custoMax: 120 },
  ],
  outra: [
    { titulo: 'Paleta de duas cores', descricao: 'Escolha duas cores e repita em balões, toalhas e guardanapos: o conjunto parece planejado.', materiais: ['Balões', 'Toalhas', 'Guardanapos'], custoMin: 100, custoMax: 300 },
    { titulo: 'Luzes de fio', descricao: 'Cordões de luz quente deixam qualquer espaço acolhedor.', materiais: ['Cordão de luz', 'Ganchos'], custoMin: 50, custoMax: 150 },
    { titulo: 'Flores nas mesas', descricao: 'Pequenos arranjos de flores em copos ou garrafas.', materiais: ['Flores', 'Garrafas'], custoMin: 60, custoMax: 200 },
  ],
}
