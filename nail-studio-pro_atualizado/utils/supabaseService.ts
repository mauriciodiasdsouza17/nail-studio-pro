
import { supabase } from './supabase';
import { Cliente, Servico, Agendamento, Produto, FotoCliente, Despesa, StudioConfig } from '../types';

export const supabaseService = {
  getClient() {
    if (!supabase) return null;
    return supabase;
  },

  // --- Clientes ---
  async getClientes(): Promise<Cliente[]> {
    const client = this.getClient();
    if (!client) return [];
    const { data, error } = await client.from('clientes').select('*');
    if (error) throw error;
    return data.map(c => ({
      id: c.id,
      nome: c.nome,
      apelido: c.apelido,
      nascimento: c.nascimento,
      telefone: c.telefone,
      instagram: c.instagram,
      preferencias: c.preferencias,
      observacoes: c.observacoes,
      consentimentoLgpd: c.consentimento_lgpd,
      dataCadastro: c.data_cadastro
    }));
  },
  async upsertClientes(clientes: Cliente[]) {
    const client = this.getClient();
    if (!client) return;
    const payload = clientes.map(c => ({
      id: c.id,
      nome: c.nome,
      apelido: c.apelido,
      nascimento: c.nascimento,
      telefone: c.telefone,
      instagram: c.instagram,
      preferencias: c.preferencias,
      observacoes: c.observacoes,
      consentimento_lgpd: c.consentimentoLgpd,
      data_cadastro: c.dataCadastro
    }));
    const { error } = await client.from('clientes').upsert(payload);
    if (error) throw error;
  },

  // --- Servicos ---
  async getServicos(): Promise<Servico[]> {
    const client = this.getClient();
    if (!client) return [];
    const { data, error } = await client.from('servicos').select('*');
    if (error) throw error;
    return data.map(s => ({
      id: s.id,
      nome: s.nome,
      descricao: s.descricao,
      duracaoPadrao: s.duracao_padrao,
      precoVigente: s.preco_vigente,
      historicoPrecos: s.historico_precos
    }));
  },
  async upsertServicos(servicos: Servico[]) {
    const client = this.getClient();
    if (!client) return;
    const payload = servicos.map(s => ({
      id: s.id,
      nome: s.nome,
      descricao: s.descricao,
      duracao_padrao: s.duracaoPadrao,
      preco_vigente: s.precoVigente,
      historico_precos: s.historicoPrecos
    }));
    const { error } = await client.from('servicos').upsert(payload);
    if (error) throw error;
  },

  // --- Agendamentos ---
  async getAgendamentos(): Promise<Agendamento[]> {
    const client = this.getClient();
    if (!client) return [];
    const { data, error } = await client.from('agendamentos').select('*');
    if (error) throw error;
    return data.map(a => ({
      id: a.id,
      clienteId: a.cliente_id,
      servicosIds: a.servicos_ids,
      servicosAdicionais: a.servicos_adicionais,
      data: a.data,
      horaInicio: a.hora_inicio,
      duracaoTotal: a.duracao_total,
      status: a.status,
      observacoes: a.observacoes,
      valorFinal: a.valor_final,
      formaPagamento: a.forma_pagamento,
      motivoCancelamento: a.motivo_cancelamento
    }));
  },
  async upsertAgendamentos(agendamentos: Agendamento[]) {
    const client = this.getClient();
    if (!client) return;
    const payload = agendamentos.map(a => ({
      id: a.id,
      cliente_id: a.clienteId,
      servicos_ids: a.servicosIds,
      servicos_adicionais: a.servicosAdicionais || [],
      data: a.data,
      hora_inicio: a.horaInicio,
      duracao_total: a.duracaoTotal,
      status: a.status,
      observacoes: a.observacoes,
      valor_final: a.valorFinal,
      forma_pagamento: a.formaPagamento,
      motivo_cancelamento: a.motivoCancelamento
    }));
    const { error } = await client.from('agendamentos').upsert(payload);
    if (error) throw error;
  },

  // --- Produtos ---
  async getProdutos(): Promise<Produto[]> {
    const client = this.getClient();
    if (!client) return [];
    const { data, error } = await client.from('produtos').select('*');
    if (error) throw error;
    return data.map(p => ({
      id: p.id,
      nome: p.nome,
      marca: p.marca,
      categoria: p.categoria,
      unidade: p.unidade,
      custoMedio: p.custo_medio,
      estoqueAtual: p.estoque_atual,
      estoqueMinimo: p.estoque_minimo,
      local: p.local,
      lotes: p.lotes
    }));
  },
  async upsertProdutos(produtos: Produto[]) {
    const client = this.getClient();
    if (!client) return;
    const payload = produtos.map(p => ({
      id: p.id,
      nome: p.nome,
      marca: p.marca,
      categoria: p.categoria,
      unidade: p.unidade,
      custo_medio: p.custoMedio,
      estoque_atual: p.estoqueAtual,
      estoque_minimo: p.estoqueMinimo,
      local: p.local,
      lotes: p.lotes
    }));
    const { error } = await client.from('produtos').upsert(payload);
    if (error) throw error;
  },

  // --- Fotos ---
  async getFotos(): Promise<FotoCliente[]> {
    const client = this.getClient();
    if (!client) return [];
    const { data, error } = await client.from('fotos').select('*');
    if (error) throw error;
    return data.map(f => ({
      id: f.id,
      clienteId: f.cliente_id,
      atendimentoId: f.atendimento_id,
      tipo: f.tipo,
      url: f.url,
      data: f.data
    }));
  },
  async upsertFotos(fotos: FotoCliente[]) {
    const client = this.getClient();
    if (!client) return;
    const payload = fotos.map(f => ({
      id: f.id,
      cliente_id: f.clienteId,
      atendimento_id: f.atendimentoId,
      tipo: f.tipo,
      url: f.url,
      data: f.data
    }));
    const { error } = await client.from('fotos').upsert(payload);
    if (error) throw error;
  },

  // --- Despesas ---
  async getDespesas(): Promise<Despesa[]> {
    const client = this.getClient();
    if (!client) return [];
    const { data, error } = await client.from('despesas').select('*');
    if (error) throw error;
    return data.map(d => ({
      id: d.id,
      descricao: d.descricao,
      valor: d.valor,
      data: d.data,
      categoria: d.categoria,
      recorrente: d.recorrente
    }));
  },
  async upsertDespesas(despesas: Despesa[]) {
    const client = this.getClient();
    if (!client) return;
    const payload = despesas.map(d => ({
      id: d.id,
      descricao: d.descricao,
      valor: d.valor,
      data: d.data,
      categoria: d.categoria,
      recorrente: d.recorrente
    }));
    const { error } = await client.from('despesas').upsert(payload);
    if (error) throw error;
  },

  // --- StudioConfig ---
  async getStudioConfig(): Promise<StudioConfig | null> {
    const client = this.getClient();
    if (!client) return null;
    const { data, error } = await client.from('studio_config').select('*').single();
    if (error && error.code !== 'PGRST116') throw error;
    if (!data) return null;
    return {
      nome: data.nome,
      telefone: data.telefone,
      redesSociais: data.redes_sociais,
      logoUrl: data.logo_url,
      bannerUrl: data.banner_url,
      primaryColor: data.primary_color,
      secondaryColor: data.secondary_color,
      backgroundColor: data.background_color,
      successColor: data.success_color,
      errorColor: data.error_color,
      textColor: data.text_color,
      logoWidth: data.logo_width
    };
  },
  async upsertStudioConfig(config: StudioConfig) {
    const client = this.getClient();
    if (!client) return;
    const payload = {
      id: '00000000-0000-0000-0000-000000000000',
      nome: config.nome,
      telefone: config.telefone,
      redes_sociais: config.redesSociais,
      logo_url: config.logoUrl,
      banner_url: config.bannerUrl,
      primary_color: config.primaryColor,
      secondary_color: config.secondaryColor,
      background_color: config.backgroundColor,
      success_color: config.successColor,
      error_color: config.errorColor,
      text_color: config.textColor,
      logo_width: config.logoWidth
    };
    const { error } = await client.from('studio_config').upsert(payload);
    if (error) throw error;
  }
};
