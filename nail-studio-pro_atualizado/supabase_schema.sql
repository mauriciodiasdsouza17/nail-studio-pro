
-- SQL Schema for Supabase
-- Run this in your Supabase SQL Editor

-- 1. Clientes
CREATE TABLE IF NOT EXISTS clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  apelido TEXT,
  nascimento DATE,
  telefone TEXT NOT NULL,
  instagram TEXT,
  preferencias JSONB DEFAULT '{}'::jsonb,
  observacoes TEXT,
  consentimento_lgpd BOOLEAN DEFAULT FALSE,
  data_cadastro TIMESTAMPTZ DEFAULT NOW(),
  user_id UUID REFERENCES auth.users(id) -- Optional: for multi-user
);

-- 2. Servicos
CREATE TABLE IF NOT EXISTS servicos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  descricao TEXT,
  duracao_padrao INTEGER NOT NULL,
  preco_vigente NUMERIC NOT NULL,
  historico_precos JSONB DEFAULT '[]'::jsonb,
  user_id UUID REFERENCES auth.users(id)
);

-- 3. Agendamentos
CREATE TABLE IF NOT EXISTS agendamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  servicos_ids JSONB NOT NULL,
  servicos_adicionais JSONB DEFAULT '[]'::jsonb,
  data DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  duracao_total INTEGER NOT NULL,
  status TEXT NOT NULL,
  observacoes TEXT,
  valor_final NUMERIC,
  forma_pagamento TEXT,
  motivo_cancelamento TEXT,
  user_id UUID REFERENCES auth.users(id)
);

-- 4. Produtos
CREATE TABLE IF NOT EXISTS produtos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  marca TEXT,
  categoria TEXT,
  unidade TEXT,
  custo_medio NUMERIC DEFAULT 0,
  estoque_atual INTEGER DEFAULT 0,
  estoque_minimo INTEGER DEFAULT 5,
  local TEXT,
  lotes JSONB DEFAULT '[]'::jsonb,
  user_id UUID REFERENCES auth.users(id)
);

-- 5. Fotos
CREATE TABLE IF NOT EXISTS fotos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  atendimento_id UUID REFERENCES agendamentos(id) ON DELETE SET NULL,
  tipo TEXT NOT NULL,
  url TEXT NOT NULL, -- Base64 for now, or Storage URL
  data TIMESTAMPTZ DEFAULT NOW(),
  user_id UUID REFERENCES auth.users(id)
);

-- 6. Despesas
CREATE TABLE IF NOT EXISTS despesas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  descricao TEXT NOT NULL,
  valor NUMERIC NOT NULL,
  data DATE NOT NULL,
  categoria TEXT NOT NULL,
  recorrente BOOLEAN DEFAULT FALSE,
  user_id UUID REFERENCES auth.users(id)
);

-- 7. Config
CREATE TABLE IF NOT EXISTS studio_config (
  id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000000', -- Single row config
  nome TEXT NOT NULL,
  telefone TEXT,
  redes_sociais TEXT,
  logo_url TEXT,
  banner_url TEXT,
  primary_color TEXT,
  secondary_color TEXT,
  background_color TEXT,
  success_color TEXT,
  error_color TEXT,
  text_color TEXT,
  logo_width INTEGER,
  user_id UUID REFERENCES auth.users(id)
);

-- Enable RLS (Row Level Security)
-- For now, we'll allow all if no auth is set up, but ideally:
-- ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Allow all for now" ON clientes FOR ALL USING (true);
-- (Repeat for other tables)
