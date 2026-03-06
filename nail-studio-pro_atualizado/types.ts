
export type StatusAtendimento = 'Agendado' | 'Em andamento' | 'Concluído' | 'Cancelado' | 'Não compareceu';

export interface Cliente {
  id: string;
  nome: string;
  apelido?: string;
  nascimento?: string;
  telefone: string;
  instagram?: string;
  preferencias: {
    cores?: string;
    types?: string;
    produtos?: string;
  };
  observacoes?: string;
  consentimentoLgpd: boolean;
  dataCadastro: string;
}

export interface Servico {
  id: string;
  nome: string;
  descricao: string;
  duracaoPadrao: number; // minutos
  precoVigente: number;
  historicoPrecos: Array<{
    dataInicio: string;
    dataFim?: string;
    preco: number;
  }>;
}

export interface ServicoAdicional {
  id: string;
  descricao: string;
  valor: number;
}

export interface Agendamento {
  id: string;
  clienteId: string;
  servicosIds: string[];
  servicosAdicionais?: ServicoAdicional[];
  data: string; // ISO String
  horaInicio: string; // HH:mm
  duracaoTotal: number;
  status: StatusAtendimento;
  observacoes?: string;
  valorFinal?: number;
  formaPagamento?: string;
  motivoCancelamento?: string;
}

export interface FotoCliente {
  id: string;
  clienteId: string;
  atendimentoId?: string;
  tipo: 'Antes' | 'Depois';
  url: string; // Base64 or Blob
  data: string;
}

export interface Lote {
  id: string;
  dataEntrada: string;
  quantidade: number;
  custoUnitario: number;
  validade?: string;
}

export interface Produto {
  id: string;
  nome: string;
  marca: string;
  categoria: string;
  unidade: string;
  custoMedio: number;
  estoqueAtual: number;
  estoqueMinimo: number;
  local?: string;
  lotes: Lote[];
}

export interface Despesa {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  categoria: string;
  recorrente: boolean;
}

export interface StudioConfig {
  nome: string;
  telefone: string;
  redesSociais: string;
  logoUrl?: string;
  bannerUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  successColor: string;
  errorColor: string;
  textColor: string;
  logoWidth: number;
}
