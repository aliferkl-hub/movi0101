import loginAdegaImg from '../assets/images/login_adega_empreendedor_1796940775358.jpg';
import estabelecimentosImg from '../assets/images/modulo_estabelecimentos_1796940775382.jpg';
import distribuicaoImg from '../assets/images/modulo_distribuicao_1796940775449.jpg';
import representantesImg from '../assets/images/modulo_representantes_1796940776007.jpg';
import mapaComunidadeImg from '../assets/images/modulo_mapa_comunidade_1796940776314.jpg';
import produtosBebidasImg from '../assets/images/modulo_produtos_bebidas_1796940776678.jpg';
import movilogBackgroundImg from '../assets/images/movilog_background_1797031650298.jpg';

const mansaoMarombaBackgroundImg = '/assets/aistudio/Emblema_Alien_gena_Neon_com_Espadas__1__0d7f6053.png';

export type MmMediaKey =
  | 'login'
  | 'estabelecimentos'
  | 'distribuicao'
  | 'representantes'
  | 'mapa'
  | 'produtos'
  | 'impacto'
  | 'mansao_maromba_bg'
  | 'movilog_bg';

export interface MmMediaDescriptor {
  key: MmMediaKey;
  src?: string;
  alt: string;
  title: string;
  caption: string;
}

export const MM_MEDIA_REGISTRY: Record<MmMediaKey, MmMediaDescriptor> = {
  mansao_maromba_bg: {
    key: 'mansao_maromba_bg',
    src: mansaoMarombaBackgroundImg,
    alt: 'Arte cósmica oficial Mansão Maromba com alienígena de olhos roxos luminosos, duas espadas cruzadas e fumaça cósmica violeta sobre fundo preto profundo',
    title: 'Mansão Maromba · Identidade Oficial',
    caption: 'Atitude cósmica e presença nacional nas quebradas.',
  },
  movilog_bg: {
    key: 'movilog_bg',
    src: movilogBackgroundImg,
    alt: 'Arte conceitual MoviLog com Jardim do Éden, Árvore da Vida iluminada em violeta, símbolos ancestrais mesopotâmicos Anunnaki e rotas logísticas globais sobre fundo preto profundo',
    title: 'MoviLog · Jardim da Inteligência Logística',
    caption: 'Tecnologia ancestral, rotas globais e centros de distribuição conectados.',
  },
  login: {
    key: 'login',
    src: loginAdegaImg,
    alt: 'Empreendedor brasileiro adulto em frente à sua adega de bairro com geladeiras iluminadas e comunidade ao fundo',
    title: 'Da Quebrada para o Brasil',
    caption: 'Empreendedores reais movimentando o comércio local com tecnologia e presença.',
  },
  estabelecimentos: {
    key: 'estabelecimentos',
    src: estabelecimentosImg,
    alt: 'Comerciantes brasileiros organizando mercadorias e geladeiras dentro de seu ponto de venda',
    title: 'Rede de Estabelecimentos',
    caption: 'Adegas, tabacarias e mercados de bairro conectados ao abastecimento direto.',
  },
  distribuicao: {
    key: 'distribuicao',
    src: distribuicaoImg,
    alt: 'Equipe logística carregando caixas de mercadorias em centro de distribuição moderno com vans',
    title: 'Distribuição & Operação MoviLog',
    caption: 'Centro de distribuição, separação ágil e entregas regionais rastreadas.',
  },
  representantes: {
    key: 'representantes',
    src: representantesImg,
    alt: 'Representante comercial em visita técnica com tablet atendendo comerciante no balcão de loja de bairro',
    title: 'Expansão Comercial em Campo',
    caption: 'Atendimento próximo ao lojista, carteira ativa e abertura de novos pontos.',
  },
  mapa: {
    key: 'mapa',
    src: mapaComunidadeImg,
    alt: 'Vista aérea em entardecer dourado de comunidade urbana brasileira e corredores comerciais',
    title: 'Inteligência Territorial & Quebradas',
    caption: 'Leitura geográfica de regiões, cobertura de entrega e potencial de expansão.',
  },
  produtos: {
    key: 'produtos',
    src: produtosBebidasImg,
    alt: 'Exposição publicitária de garrafas e latas geladas sobre pedra escura com iluminação quente e violeta',
    title: 'Portfólio & Mix Comercial',
    caption: 'Gestão de linhas, disponibilidade regional e giro nos pontos de venda.',
  },
  impacto: {
    key: 'impacto',
    alt: 'Ilustração editorial de impacto comunitário, rede comercial e conexão entre quebradas do Brasil',
    title: 'Impacto Comunitário & Rede Local',
    caption: 'Mansão Maromba movimentando as quebradas com oportunidade e escala nacional.',
  },
};
