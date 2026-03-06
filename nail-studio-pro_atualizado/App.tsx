
import React, { useState, useEffect } from 'react';
import { 
  Menu, X, Home, Calendar, Users, Paintbrush, FileText, 
  Package, BarChart3, Palette, Database, Eye, EyeOff, 
  Sparkles, LogOut, Bell, TrendingUp
} from 'lucide-react';
import localforage from 'localforage';
import { 
  Cliente, Servico, Agendamento, Produto, 
  StudioConfig, FotoCliente 
} from './types';
import { DEFAULT_STUDIO_CONFIG } from './constants';

// --- Modules ---
import Dashboard from './modules/Dashboard';
import Agenda from './modules/Agenda';
import Clientes from './modules/Clientes';
import Servicos from './modules/Servicos';
import Recibos from './modules/Recibos';
import Estoque from './modules/Estoque';
import Relatorios from './modules/Relatorios';
import Personalizacao from './modules/Personalizacao';
import Backup from './modules/Backup';
import Balanco from './modules/Balanco';
import ListaAgendamentos from './modules/ListaAgendamentos';

import NotificationCenter from './components/NotificationCenter';

import { supabaseService } from './utils/supabaseService';

export const AppContext = React.createContext<any>(null);

const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [loading, setLoading] = useState(true);

  // Data State
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [fotos, setFotos] = useState<FotoCliente[]>([]);
  const [despesas, setDespesas] = useState<any[]>([]);
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_STUDIO_CONFIG);
  const [syncing, setSyncing] = useState(false);
  const [supabaseEnabled] = useState(!!(import.meta as any).env.VITE_SUPABASE_URL);

  // Sync CSS variables with expanded config
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', config.primaryColor);
    root.style.setProperty('--secondary-color', config.secondaryColor);
    root.style.setProperty('--background-color', config.backgroundColor);
    root.style.setProperty('--success-color', config.successColor);
    root.style.setProperty('--error-color', config.errorColor);
    root.style.setProperty('--text-color', config.textColor);
  }, [config]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Try Supabase first if enabled
        if (supabaseEnabled) {
          try {
            const [sClientes, sServicos, sAgendamentos, sProdutos, sFotos, sDespesas, sConfig] = await Promise.all([
              supabaseService.getClientes(),
              supabaseService.getServicos(),
              supabaseService.getAgendamentos(),
              supabaseService.getProdutos(),
              supabaseService.getFotos(),
              supabaseService.getDespesas(),
              supabaseService.getStudioConfig()
            ]);

            if (sClientes.length) setClientes(sClientes);
            if (sServicos.length) setServicos(sServicos);
            if (sAgendamentos.length) setAgendamentos(sAgendamentos);
            if (sProdutos.length) setProdutos(sProdutos);
            if (sFotos.length) setFotos(sFotos);
            if (sDespesas.length) setDespesas(sDespesas);
            if (sConfig) setConfig(sConfig);

            // If we got data from Supabase, we're good
            if (sClientes.length || sServicos.length || sAgendamentos.length) {
              setLoading(false);
              return;
            }
          } catch (supaErr) {
            console.warn("Supabase load failed, falling back to local storage:", supaErr);
          }
        }

        // Fallback to localforage
        const storedClientes = await localforage.getItem<Cliente[]>('clientes');
        const storedServicos = await localforage.getItem<Servico[]>('servicos');
        const storedAgendamentos = await localforage.getItem<Agendamento[]>('agendamentos');
        const storedProdutos = await localforage.getItem<Produto[]>('produtos');
        const storedConfig = await localforage.getItem<StudioConfig>('config');
        const storedFotos = await localforage.getItem<FotoCliente[]>('fotos');
        const storedDespesas = await localforage.getItem<any[]>('despesas');

        if (storedClientes) setClientes(storedClientes);
        if (storedServicos) setServicos(storedServicos);
        if (storedAgendamentos) setAgendamentos(storedAgendamentos);
        if (storedProdutos) {
          const migratedProdutos = storedProdutos.map((p: any) => ({
            ...p,
            lotes: p.lotes || []
          }));
          setProdutos(migratedProdutos);
        }
        if (storedConfig) setConfig({ ...DEFAULT_STUDIO_CONFIG, ...storedConfig });
        if (storedFotos) setFotos(storedFotos);
        if (storedDespesas) setDespesas(storedDespesas);
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Auto-save & Supabase Sync
  useEffect(() => {
    if (loading) return;

    const syncAll = async () => {
      try {
        setSyncing(true);
        
        // Save to local storage first (fast)
        await Promise.all([
          localforage.setItem('clientes', clientes),
          localforage.setItem('servicos', servicos),
          localforage.setItem('agendamentos', agendamentos),
          localforage.setItem('produtos', produtos),
          localforage.setItem('config', config),
          localforage.setItem('fotos', fotos),
          localforage.setItem('despesas', despesas)
        ]);

        if (supabaseEnabled) {
          // SYNC ORDER IS CRITICAL for Foreign Keys
          // 1. Independent tables
          await Promise.all([
            supabaseService.upsertClientes(clientes),
            supabaseService.upsertServicos(servicos),
            supabaseService.upsertProdutos(produtos),
            supabaseService.upsertStudioConfig(config),
            supabaseService.upsertDespesas(despesas)
          ]);

          // 2. Dependent tables
          // Agendamentos depends on Clientes and Servicos
          await supabaseService.upsertAgendamentos(agendamentos);
          
          // Fotos depends on Clientes and Agendamentos
          await supabaseService.upsertFotos(fotos);
        }
      } catch (err) {
        console.error("Erro na sincronização:", err);
      } finally {
        setSyncing(false);
      }
    };

    // Debounce sync to avoid too many requests
    const timeoutId = setTimeout(syncAll, 1000);
    return () => clearTimeout(timeoutId);
  }, [
    clientes, servicos, agendamentos, produtos, 
    config, fotos, despesas, loading, supabaseEnabled
  ]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'clientes', label: 'Clientes', icon: Users },
    { id: 'servicos', label: 'Serviços & Preços', icon: Paintbrush },
    { id: 'recibos', label: 'Recibos', icon: FileText },
    { id: 'estoque', label: 'Estoque', icon: Package },
    { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
    { id: 'lista-agendamentos', label: 'Visão Geral Agenda', icon: Eye },
    { id: 'balanco', label: 'Balanço', icon: TrendingUp },
    { id: 'personalizacao', label: 'Personalização', icon: Palette },
    { id: 'backup', label: 'Dados & Backup', icon: Database },
  ];

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#0A1129]">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-t-[#DDBA78] border-white/20 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-white text-lg font-medium italic tracking-widest">LUXURY NAILS STUDIO...</p>
      </div>
    </div>
  );

  return (
    <AppContext.Provider value={{
      activeModule, setActiveModule, privacyMode, 
      togglePrivacy: () => setPrivacyMode(!privacyMode),
      clientes, setClientes, servicos, setServicos, agendamentos, setAgendamentos,
      produtos, setProdutos, fotos, setFotos, despesas, setDespesas, config, setConfig
    }}>
      <div className="min-h-screen flex text-slate-900 overflow-hidden" style={{ backgroundColor: config.backgroundColor }}>
        {/* Sidebar Backdrop */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 z-[45] bg-black/60 backdrop-blur-sm md:hidden transition-opacity duration-300"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside 
          className={`fixed inset-y-0 left-0 z-50 w-72 text-white transition-transform duration-500 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static shadow-2xl`}
          style={{ backgroundColor: config.primaryColor }}
        >
          <div className="h-full flex flex-col">
            <div className="p-10 flex flex-col items-center gap-6 border-b border-white/5 shrink-0">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-secondary to-white rounded-full opacity-20 blur group-hover:opacity-40 transition-opacity"></div>
                {config.logoUrl ? (
                  <img src={config.logoUrl} className="relative rounded-[32px] object-contain p-4 bg-white/5" style={{ width: `${config.logoWidth}px` }} />
                ) : (
                  <div className="relative w-24 h-24 rounded-[32px] bg-secondary text-primary flex items-center justify-center text-5xl font-black">
                    {config.nome.charAt(0)}
                  </div>
                )}
              </div>
              <h1 className="font-black text-xl text-center tracking-tighter leading-tight px-4">{config.nome}</h1>
            </div>

            <nav className="flex-1 overflow-y-auto p-6 space-y-2 py-8 custom-scrollbar">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setActiveModule(item.id); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-4 px-6 py-4 rounded-[24px] transition-all duration-300 ${
                    activeModule === item.id 
                      ? 'bg-white text-primary font-black shadow-xl scale-[1.02]' 
                      : 'hover:bg-white/10 text-white/50 hover:text-white'
                  }`}
                  style={activeModule === item.id ? { color: config.primaryColor } : {}}
                >
                  <item.icon size={20} />
                  <span className="text-xs uppercase tracking-widest font-bold">{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="p-10 border-t border-white/5 shrink-0">
               <button onClick={() => window.location.reload()} className="w-full bg-white/5 hover:bg-white/10 rounded-[24px] p-5 flex items-center gap-4 transition-all group">
                  <LogOut size={18} className="text-white/40 group-hover:text-white" />
                  <span className="text-xs font-black uppercase tracking-widest text-white/60 group-hover:text-white">Encerrar Sessão</span>
               </button>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="bg-white/80 backdrop-blur-md border-b min-h-[5rem] md:h-28 flex items-center justify-between px-4 sm:px-10 md:px-14 shrink-0 z-10 py-4 md:py-0">
            <div className="flex items-center gap-3 sm:gap-6">
              <button onClick={() => setSidebarOpen(true)} className="md:hidden p-3 sm:p-4 bg-slate-100 rounded-2xl"><Menu size={20} /></button>
              <div>
                <h2 className="text-xl sm:text-3xl font-black tracking-tighter text-primary" style={{ color: config.primaryColor }}>
                  {navItems.find(i => i.id === activeModule)?.label}
                </h2>
                <div className="flex items-center gap-2 mt-0.5 md:mt-1">
                  <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${syncing ? 'animate-bounce bg-blue-400' : 'animate-pulse'}`} style={!syncing ? { backgroundColor: config.secondaryColor } : {}}></div>
                  <p className="text-[8px] sm:text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] sm:tracking-[0.3em]">
                    {syncing ? 'Sincronizando Nuvem...' : 'Ambiente Profissional'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-6">
               <button 
                  onClick={() => setPrivacyMode(!privacyMode)} 
                  className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-6 py-3 sm:py-4 rounded-[18px] sm:rounded-[24px] transition-all font-black text-[8px] sm:text-[10px] uppercase tracking-widest ${
                    privacyMode ? 'bg-amber-100 text-amber-700 shadow-inner' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {privacyMode ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span className="hidden sm:inline">{privacyMode ? 'Privado' : 'Visível'}</span>
                </button>
                <NotificationCenter />
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-4 sm:p-10 md:p-14 custom-scrollbar">
            {activeModule === 'dashboard' && <Dashboard />}
            {activeModule === 'agenda' && <Agenda />}
            {activeModule === 'clientes' && <Clientes />}
            {activeModule === 'servicos' && <Servicos />}
            {activeModule === 'recibos' && <Recibos />}
            {activeModule === 'estoque' && <Estoque />}
            {activeModule === 'relatorios' && <Relatorios />}
            {activeModule === 'lista-agendamentos' && <ListaAgendamentos />}
            {activeModule === 'balanco' && <Balanco />}
            {activeModule === 'personalizacao' && <Personalizacao />}
            {activeModule === 'backup' && <Backup />}
          </main>
        </div>
      </div>
    </AppContext.Provider>
  );
};

export default App;
