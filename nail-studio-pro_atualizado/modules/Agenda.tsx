
import React, { useContext, useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  User, 
  CheckCircle, 
  XCircle,
  X,
  AlertCircle,
  MessageCircle,
  DollarSign,
  UserPlus,
  FileText,
  Briefcase
} from 'lucide-react';
import { AppContext } from '../App';
import { Cliente, Agendamento, Servico, StatusAtendimento } from '../types';
import { formatDateTime, getWhatsAppLink, formatCurrency } from '../utils/formatters';

const Agenda: React.FC = () => {
  const { 
    agendamentos = [], setAgendamentos, 
    clientes = [], setClientes,
    servicos = [], setServicos,
    privacyMode, 
    config,
    setActiveModule
  } = useContext(AppContext);

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConflictWarning, setIsConflictWarning] = useState(false);
  
  // Estado para cadastro inline de cliente
  const [isRegisteringClient, setIsRegisteringClient] = useState(false);
  const [newClientData, setNewClientData] = useState({
    nome: '',
    telefone: '',
    nascimento: ''
  });

  // Estado para cadastro inline de serviço
  const [isRegisteringService, setIsRegisteringService] = useState(false);
  const [newServiceData, setNewServiceData] = useState({
    nome: '',
    preco: '',
    duracao: '120'
  });

  // Form State
  const [formData, setFormData] = useState<Partial<Agendamento>>({
    id: '',
    clienteId: '',
    servicosIds: [],
    servicosAdicionais: [],
    data: selectedDate,
    horaInicio: '09:00',
    duracaoTotal: 120,
    status: 'Agendado',
    observacoes: ''
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const filteredAgendamentos = useMemo(() => {
    return agendamentos
      .filter((a: any) => a.data === selectedDate)
      .filter((a: any) => {
        const client = clientes.find((c: any) => c.id === a.clienteId);
        return client?.nome.toLowerCase().includes(searchTerm.toLowerCase());
      })
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
  }, [agendamentos, selectedDate, searchTerm, clientes]);

  const timeToMinutes = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };

  const checkConflict = () => {
    const startMins = timeToMinutes(formData.horaInicio!);
    const endMins = startMins + (formData.duracaoTotal || 120);

    const hasConflict = agendamentos.some((a: any) => {
      if (a.data !== formData.data || a.status === 'Cancelado' || a.id === formData.id) return false;
      const aStart = timeToMinutes(a.horaInicio);
      const aEnd = aStart + a.duracaoTotal;
      return (startMins < aEnd && endMins > aStart);
    });

    return hasConflict;
  };

  const handleSave = (force = false) => {
    let finalClienteId = formData.clienteId;
    let finalServicosIds = [...(formData.servicosIds || [])];

    // 1. Cadastrar cliente inline se necessário
    if (isRegisteringClient) {
      if (!newClientData.nome || !newClientData.telefone) {
        setModalError("Preencha o Nome e Telefone da nova Diva.");
        return;
      }
      
      const newId = crypto.randomUUID();
      const newCliente: Cliente = {
        id: newId,
        nome: newClientData.nome,
        telefone: newClientData.telefone,
        nascimento: newClientData.nascimento,
        preferencias: {},
        consentimentoLgpd: true,
        dataCadastro: new Date().toISOString()
      };
      setClientes((prev: Cliente[]) => [...prev, newCliente]);
      finalClienteId = newId;
    }

    // 2. Cadastrar serviço inline se necessário
    if (isRegisteringService) {
      if (!newServiceData.nome || !newServiceData.preco) {
        setModalError("Preencha o Nome e Preço do novo serviço.");
        return;
      }

      const newServId = crypto.randomUUID();
      const novoServico: Servico = {
        id: newServId,
        nome: newServiceData.nome,
        descricao: 'Cadastrado via agenda',
        duracaoPadrao: Number(newServiceData.duracao),
        precoVigente: Number(newServiceData.preco),
        historicoPrecos: [{ dataInicio: new Date().toISOString(), preco: Number(newServiceData.preco) }]
      };
      setServicos((prev: Servico[]) => [...prev, novoServico]);
      finalServicosIds.push(newServId);
    }

    if (!finalClienteId || !formData.data || !formData.horaInicio || finalServicosIds.length === 0) {
      setModalError("Por favor, preencha todos os campos obrigatórios (Diva, Data, Hora e ao menos 1 Serviço).");
      return;
    }

    if (!force && checkConflict()) {
      setIsConflictWarning(true);
      return;
    }

    const newAgendamento = {
      ...formData,
      clienteId: finalClienteId,
      servicosIds: finalServicosIds,
      id: formData.id || crypto.randomUUID(),
    } as Agendamento;

    if (formData.id) {
      setAgendamentos((prev: Agendamento[]) => prev.map(a => a.id === formData.id ? newAgendamento : a));
    } else {
      setAgendamentos((prev: Agendamento[]) => [...prev, newAgendamento]);
    }

    setIsModalOpen(false);
    setModalError(null);
    setIsConflictWarning(false);
    setIsRegisteringClient(false);
    setIsRegisteringService(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      id: '',
      clienteId: '',
      servicosIds: [],
      servicosAdicionais: [],
      data: selectedDate,
      horaInicio: '09:00',
      duracaoTotal: 120,
      status: 'Agendado',
      observacoes: ''
    });
    setNewClientData({ nome: '', telefone: '', nascimento: '' });
    setNewServiceData({ nome: '', preco: '', duracao: '120' });
  };

  const updateStatus = (id: string, status: StatusAtendimento) => {
    setAgendamentos((prev: Agendamento[]) => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 bg-white border rounded-[24px] p-2 pr-6 shadow-sm border-slate-100">
          <button 
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() - 1);
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className="p-3 hover:bg-gray-100 rounded-2xl transition-colors"
          >
            <ChevronLeft />
          </button>
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent font-black text-xl outline-none cursor-pointer text-[#0A1129]"
          />
          <button 
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() + 1);
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className="p-3 hover:bg-gray-100 rounded-2xl transition-colors"
          >
            <ChevronRight />
          </button>
        </div>

        <div className="flex items-center gap-3">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Pesquisar Diva..." 
                className="pl-12 pr-4 py-4 bg-white border rounded-[24px] w-full md:w-64 outline-none border-slate-100 focus:ring-2 focus:ring-secondary transition-all font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
           <button 
              onClick={() => { resetForm(); setModalError(null); setIsModalOpen(true); }}
              className="px-8 py-4 bg-primary text-white rounded-[24px] flex items-center gap-2 hover:opacity-90 shadow-xl transition-all font-bold"
              style={{ backgroundColor: config.primaryColor }}
           >
             <Plus size={20} />
             <span className="hidden sm:inline">Agendar Atendimento</span>
           </button>
        </div>
      </div>

      <section className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
        {filteredAgendamentos.length === 0 ? (
          <div className="p-24 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CalendarIcon className="text-slate-200" size={40} />
            </div>
            <h4 className="text-2xl font-black text-[#0A1129] mb-2 tracking-tight">Agenda Livre</h4>
            <p className="text-slate-400 max-w-xs mx-auto">Você não possui atendimentos marcados para este dia ainda.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filteredAgendamentos.map((a: any) => {
              const client = clientes.find((c: any) => c.id === a.clienteId);
              const selectedServices = servicos.filter((s: any) => a.servicosIds.includes(s.id));
              
              return (
                <div key={a.id} className="p-8 hover:bg-slate-50/50 transition-colors flex flex-col md:flex-row md:items-center gap-8">
                  <div className="flex md:flex-col items-center gap-2 md:gap-0 shrink-0 min-w-[120px]">
                    <span className="text-3xl font-black text-[#0A1129] tracking-tighter">{a.horaInicio}</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{a.duracaoTotal} min</span>
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                       <h4 className={`text-xl font-black text-[#0A1129] tracking-tight ${privacyMode ? 'mask-data' : ''}`}>
                         {client?.nome}
                       </h4>
                       <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-[0.15em] ${
                          a.status === 'Agendado' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                          a.status === 'Em andamento' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                          a.status === 'Concluído' ? 'bg-green-50 text-green-600 border border-green-100' :
                          a.status === 'Cancelado' ? 'bg-red-50 text-red-600 border border-red-100' :
                          'bg-slate-100 text-slate-500'
                       }`}>
                         {a.status}
                       </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                       {selectedServices.map((s: any) => (
                         <span key={s.id} className="text-[11px] font-bold bg-white px-3 py-1.5 rounded-xl text-slate-600 border border-slate-100 shadow-sm">
                           {s.nome}
                         </span>
                       ))}
                       {a.servicosAdicionais?.map((s: any) => (
                         <span key={s.id} className="text-[11px] font-bold bg-amber-50 px-3 py-1.5 rounded-xl text-amber-600 border border-amber-100 shadow-sm">
                           {s.descricao} (+{formatCurrency(s.valor)})
                         </span>
                       ))}
                    </div>
                    {a.observacoes && <p className="text-sm text-slate-400 italic font-medium leading-relaxed">"{a.observacoes}"</p>}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {a.status === 'Agendado' && (
                      <button 
                        onClick={() => updateStatus(a.id, 'Em andamento')}
                        className="p-3 text-amber-600 hover:bg-amber-50 rounded-2xl transition-colors" title="Iniciar Atendimento"
                      >
                        <Clock size={22} />
                      </button>
                    )}
                    {a.status === 'Em andamento' && (
                      <button 
                        onClick={() => updateStatus(a.id, 'Concluído')}
                        className="p-3 text-green-600 hover:bg-green-50 rounded-2xl transition-colors" title="Finalizar"
                      >
                        <CheckCircle size={22} />
                      </button>
                    )}
                    {a.status === 'Concluído' && (
                       <button 
                         onClick={() => setActiveModule('recibos')}
                         className="p-3 text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-colors" title="Gerar Recibo"
                       >
                         <FileText size={22} />
                       </button>
                    )}
                    <a 
                      href={getWhatsAppLink(client?.telefone || '', `Olá ${client?.nome}! Confirmando seu horário no ${config.nome} hoje às ${a.horaInicio}. Mal posso esperar para ver você! ✨💅`)}
                      target="_blank" rel="noopener noreferrer"
                      className="p-3 text-green-500 hover:bg-green-50 rounded-2xl transition-colors" title="Lembrar via WhatsApp"
                    >
                      <MessageCircle size={22} />
                    </a>
                    <button 
                      onClick={() => { setFormData(a); setIsModalOpen(true); }}
                      className="px-6 py-3 text-xs font-black uppercase tracking-widest text-[#0A1129] border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all flex items-center gap-2"
                    >
                      <CalendarIcon size={14} />
                      Reagendar / Detalhes
                    </button>
                    {a.status !== 'Cancelado' && a.status !== 'Concluído' && (
                      <div className="flex items-center">
                        {cancelingId === a.id ? (
                          <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200">
                            <button 
                              onClick={() => {
                                updateStatus(a.id, 'Cancelado');
                                setCancelingId(null);
                              }}
                              className="px-3 py-1.5 bg-red-500 text-white text-[10px] font-black uppercase rounded-lg hover:bg-red-600 transition-colors"
                            >
                              Confirmar
                            </button>
                            <button 
                              onClick={() => setCancelingId(null)}
                              className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg"
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => setCancelingId(a.id)}
                            className="p-3 text-red-400 hover:bg-red-50 rounded-2xl transition-colors" title="Cancelar Agendamento"
                          >
                            <XCircle size={22} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-8 text-white flex justify-between items-center" style={{ backgroundColor: config.primaryColor }}>
              <div>
                <h3 className="text-2xl font-black tracking-tight">{formData.id ? 'Editar' : 'Novo'} Atendimento</h3>
                <p className="text-[10px] text-white/50 uppercase font-black tracking-widest mt-1">Gestão de Agenda</p>
              </div>
              <button onClick={() => { setIsModalOpen(false); setModalError(null); }} className="hover:rotate-90 transition-transform"><XCircle /></button>
            </div>
            
            <div className="p-6 sm:p-10 space-y-6 sm:space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar">
              {isConflictWarning && (
                <div className="bg-amber-50 border-2 border-amber-200 p-6 rounded-3xl flex gap-4 text-amber-800 animate-in slide-in-from-top-4">
                  <AlertCircle className="shrink-0" />
                  <div>
                    <p className="font-black text-lg">Conflito detectado!</p>
                    <p className="text-sm font-medium">Você já tem uma Diva marcada nesse horário. Deseja realizar um encaixe?</p>
                    <div className="mt-4 flex gap-3">
                      <button onClick={() => handleSave(true)} className="px-6 py-2 bg-amber-600 text-white rounded-xl text-xs font-black uppercase tracking-widest">Encaixar Agora</button>
                      <button onClick={() => setIsConflictWarning(false)} className="px-6 py-2 bg-white border border-amber-600 text-amber-600 rounded-xl text-xs font-black uppercase tracking-widest">Revisar Horário</button>
                    </div>
                  </div>
                </div>
              )}

              {modalError && (
                <div className="bg-red-50 border-2 border-red-100 p-6 rounded-3xl flex items-center gap-4 text-red-600 animate-in slide-in-from-top-4">
                  <AlertCircle className="shrink-0" />
                  <p className="font-bold text-sm flex-1">{modalError}</p>
                  <button onClick={() => setModalError(null)} className="p-2 hover:bg-red-100 rounded-xl">
                    <X size={18} />
                  </button>
                </div>
              )}

              <div className="space-y-6">
                {/* Seleção/Cadastro de Diva */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Diva / Cliente *</label>
                    <button 
                      onClick={() => setIsRegisteringClient(!isRegisteringClient)}
                      className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1 hover:underline"
                      style={{ color: config.secondaryColor }}
                    >
                      {isRegisteringClient ? 'Selecionar Existente' : '+ Nova Diva'}
                    </button>
                  </div>
                  
                  {isRegisteringClient ? (
                    <div className="p-6 bg-slate-50 rounded-3xl space-y-4 border border-slate-100 animate-in fade-in duration-300">
                       <input 
                         type="text" 
                         placeholder="Nome Completo da Diva"
                         value={newClientData.nome}
                         onChange={(e) => setNewClientData({...newClientData, nome: e.target.value})}
                         className="w-full p-4 bg-white border rounded-2xl outline-none focus:ring-2 focus:ring-secondary font-bold"
                       />
                       <div className="grid grid-cols-2 gap-4">
                          <input 
                            type="text" 
                            placeholder="WhatsApp"
                            value={newClientData.telefone}
                            onChange={(e) => setNewClientData({...newClientData, telefone: e.target.value})}
                            className="w-full p-4 bg-white border rounded-2xl outline-none focus:ring-2 focus:ring-secondary font-bold"
                          />
                          <input 
                            type="date" 
                            value={newClientData.nascimento}
                            onChange={(e) => setNewClientData({...newClientData, nascimento: e.target.value})}
                            className="w-full p-4 bg-white border rounded-2xl outline-none focus:ring-2 focus:ring-secondary font-bold"
                          />
                       </div>
                    </div>
                  ) : (
                    <select 
                      value={formData.clienteId} 
                      onChange={(e) => setFormData({...formData, clienteId: e.target.value})}
                      className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[24px] outline-none focus:border-secondary focus:bg-white transition-all font-bold text-slate-700 appearance-none"
                    >
                      <option value="">Escolher Diva Cadastrada</option>
                      {clientes.map((c: any) => (
                        <option key={c.id} value={c.id}>{c.nome}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Data</label>
                    <input 
                      type="date" 
                      value={formData.data} 
                      onChange={(e) => setFormData({...formData, data: e.target.value})}
                      className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[24px] outline-none focus:border-secondary focus:bg-white transition-all font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Hora de Início</label>
                    <input 
                      type="time" 
                      value={formData.horaInicio} 
                      onChange={(e) => setFormData({...formData, horaInicio: e.target.value})}
                      className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[24px] outline-none focus:border-secondary focus:bg-white transition-all font-bold"
                    />
                  </div>
                </div>

                {/* Seleção/Cadastro de Serviço */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Serviços Desejados *</label>
                    <button 
                      onClick={() => setIsRegisteringService(!isRegisteringService)}
                      className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1 hover:underline"
                      style={{ color: config.secondaryColor }}
                    >
                      {isRegisteringService ? 'Listar Cadastrados' : '+ Novo Serviço'}
                    </button>
                  </div>

                  {isRegisteringService ? (
                    <div className="p-6 bg-slate-50 rounded-3xl space-y-4 border border-slate-100 animate-in fade-in duration-300">
                       <input 
                         type="text" 
                         placeholder="Nome do Novo Serviço"
                         value={newServiceData.nome}
                         onChange={(e) => setNewServiceData({...newServiceData, nome: e.target.value})}
                         className="w-full p-4 bg-white border rounded-2xl outline-none focus:ring-2 focus:ring-secondary font-bold"
                       />
                       <div className="grid grid-cols-2 gap-4">
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">R$</span>
                            <input 
                              type="number" 
                              placeholder="Preço"
                              value={newServiceData.preco}
                              onChange={(e) => setNewServiceData({...newServiceData, preco: e.target.value})}
                              className="w-full p-4 pl-10 bg-white border rounded-2xl outline-none focus:ring-2 focus:ring-secondary font-bold"
                            />
                          </div>
                          <div className="relative">
                            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                              type="number" 
                              placeholder="Minutos"
                              value={newServiceData.duracao}
                              onChange={(e) => setNewServiceData({...newServiceData, duracao: e.target.value})}
                              className="w-full p-4 pl-10 bg-white border rounded-2xl outline-none focus:ring-2 focus:ring-secondary font-bold"
                            />
                          </div>
                       </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {servicos.length === 0 ? (
                        <p className="text-center py-4 text-xs text-slate-400 italic">Nenhum serviço disponível. Cadastre um novo acima.</p>
                      ) : (
                        servicos.map((s: any) => (
                          <label key={s.id} className="flex items-center gap-4 p-4 border rounded-[24px] hover:bg-slate-50 cursor-pointer transition-colors group">
                            <input 
                              type="checkbox" 
                              checked={formData.servicosIds?.includes(s.id)} 
                              onChange={(e) => {
                                const ids = formData.servicosIds || [];
                                if (e.target.checked) {
                                  setFormData({...formData, servicosIds: [...ids, s.id]});
                                } else {
                                  setFormData({...formData, servicosIds: ids.filter(id => id !== s.id)});
                                }
                              }}
                              className="w-6 h-6 accent-primary rounded-lg"
                            />
                            <div className="flex-1">
                               <p className="text-sm font-black text-[#0A1129] group-hover:text-primary">{s.nome}</p>
                               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{s.duracaoPadrao} min • {formatCurrency(s.precoVigente)}</p>
                            </div>
                          </label>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Serviços Adicionais */}
                <div className="space-y-4 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Serviços Adicionais (Extras)</label>
                    <button 
                      onClick={() => {
                        const extras = formData.servicosAdicionais || [];
                        setFormData({
                          ...formData, 
                          servicosAdicionais: [...extras, { id: crypto.randomUUID(), descricao: '', valor: 0 }]
                        });
                      }}
                      className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1 text-primary hover:underline"
                    >
                      + Adicionar Extra
                    </button>
                  </div>

                  {formData.servicosAdicionais?.length === 0 ? (
                    <p className="text-[10px] text-slate-400 italic text-center py-2">Nenhum serviço adicional adicionado.</p>
                  ) : (
                    <div className="space-y-3">
                      {formData.servicosAdicionais?.map((extra, index) => (
                        <div key={extra.id} className="flex gap-2 items-center animate-in slide-in-from-left-2">
                          <input 
                            type="text" 
                            placeholder="Descrição (ex: Decoração)"
                            value={extra.descricao}
                            onChange={(e) => {
                              const newExtras = [...(formData.servicosAdicionais || [])];
                              newExtras[index].descricao = e.target.value;
                              setFormData({...formData, servicosAdicionais: newExtras});
                            }}
                            className="flex-1 p-3 bg-white border rounded-xl outline-none focus:ring-2 focus:ring-secondary font-bold text-sm"
                          />
                          <div className="relative w-28">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">R$</span>
                            <input 
                              type="number" 
                              placeholder="Valor"
                              value={extra.valor || ''}
                              onChange={(e) => {
                                const newExtras = [...(formData.servicosAdicionais || [])];
                                newExtras[index].valor = Number(e.target.value);
                                setFormData({...formData, servicosAdicionais: newExtras});
                              }}
                              className="w-full p-3 pl-8 bg-white border rounded-xl outline-none focus:ring-2 focus:ring-secondary font-bold text-sm"
                            />
                          </div>
                          <button 
                            onClick={() => {
                              const newExtras = (formData.servicosAdicionais || []).filter((_, i) => i !== index);
                              setFormData({...formData, servicosAdicionais: newExtras});
                            }}
                            className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <XCircle size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Observações do Dia</label>
                  <textarea 
                    value={formData.observacoes} 
                    onChange={(e) => setFormData({...formData, observacoes: e.target.value})}
                    className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[24px] outline-none focus:border-secondary focus:bg-white transition-all font-medium h-32"
                    placeholder="Ex: Cor escolhida: Nude Rosé..."
                  />
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-10 bg-slate-50 border-t flex flex-wrap sm:flex-nowrap gap-4">
              {formData.id && formData.status !== 'Cancelado' && (
                <button 
                  onClick={() => {
                    updateStatus(formData.id!, 'Cancelado');
                    setIsModalOpen(false);
                  }}
                  className="px-6 py-5 bg-white border border-red-200 text-red-500 rounded-[24px] font-bold hover:bg-red-50 transition-all flex items-center gap-2"
                >
                  <XCircle size={20} />
                  Cancelar Atendimento
                </button>
              )}
              <button 
                onClick={() => handleSave()}
                className="flex-1 py-5 bg-primary text-white rounded-[24px] font-black text-lg shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                style={{ backgroundColor: config.primaryColor }}
              >
                Confirmar Horário
              </button>
              <button 
                onClick={() => { setIsModalOpen(false); setModalError(null); }}
                className="px-10 py-5 bg-white border border-slate-200 text-slate-400 rounded-[24px] font-bold hover:bg-gray-50 transition-all"
              >
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Agenda;
