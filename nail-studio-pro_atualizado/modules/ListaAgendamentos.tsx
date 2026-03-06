
import React, { useContext, useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Plane
} from 'lucide-react';
import { AppContext } from '../App';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const ListaAgendamentos: React.FC = () => {
  const { agendamentos, setAgendamentos, clientes, servicos, config, privacyMode, setActiveModule } = useContext(AppContext);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const filteredAgendamentos = useMemo(() => {
    return agendamentos.filter((a: any) => {
      const cliente = clientes.find((c: any) => c.id === a.clienteId);
      const matchesSearch = cliente?.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            a.observacoes?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'Todos' || a.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    }).sort((a: any, b: any) => new Date(a.data).getTime() - new Date(b.data).getTime());
  }, [agendamentos, clientes, searchTerm, statusFilter]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Concluído': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'Cancelado': return 'text-rose-600 bg-rose-50 border-rose-100';
      case 'Agendado': return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'Em andamento': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'Não compareceu': return 'text-slate-600 bg-slate-50 border-slate-100';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header com Planejamento de Férias */}
      <div className="bg-white rounded-[40px] p-8 sm:p-12 shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Plane size={200} className="rotate-12" />
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h3 className="text-3xl font-black tracking-tighter text-slate-900">Visão Geral de Agenda</h3>
              <p className="text-slate-400 font-medium mt-2 max-w-md">
                Visualize todos os seus compromissos futuros e passados. Ideal para planejar folgas, férias e analisar sua produtividade.
              </p>
            </div>
            
            <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-[24px] border border-slate-100">
              <button 
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-3 hover:bg-white hover:shadow-md rounded-2xl transition-all"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-black uppercase tracking-widest px-4 min-w-[140px] text-center">
                {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
              </span>
              <button 
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-3 hover:bg-white hover:shadow-md rounded-2xl transition-all"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
            <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total no Mês</p>
              <p className="text-2xl font-black text-slate-900">
                {agendamentos.filter((a: any) => isWithinInterval(new Date(a.data), { start: monthStart, end: monthEnd })).length}
              </p>
            </div>
            <div className="bg-emerald-50 p-6 rounded-[32px] border border-emerald-100">
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Concluídos</p>
              <p className="text-2xl font-black text-emerald-600">
                {agendamentos.filter((a: any) => a.status === 'Concluído' && isWithinInterval(new Date(a.data), { start: monthStart, end: monthEnd })).length}
              </p>
            </div>
            <div className="bg-amber-50 p-6 rounded-[32px] border border-amber-100">
              <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1">Agendados</p>
              <p className="text-2xl font-black text-amber-600">
                {agendamentos.filter((a: any) => a.status === 'Agendado' && isWithinInterval(new Date(a.data), { start: monthStart, end: monthEnd })).length}
              </p>
            </div>
            <div className="bg-rose-50 p-6 rounded-[32px] border border-rose-100">
              <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Cancelados</p>
              <p className="text-2xl font-black text-rose-600">
                {agendamentos.filter((a: any) => a.status === 'Cancelado' && isWithinInterval(new Date(a.data), { start: monthStart, end: monthEnd })).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por Diva ou observação..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[24px] outline-none focus:ring-4 focus:ring-primary/5 transition-all font-medium"
          />
        </div>
          <div className="flex gap-2 bg-white p-2 rounded-[24px] border border-slate-100">
            {['Todos', 'Agendado', 'Em andamento', 'Concluído', 'Cancelado'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  statusFilter === status 
                    ? 'bg-slate-900 text-white shadow-lg' 
                    : 'text-slate-400 hover:bg-slate-50'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
      </div>

      {/* Lista de Agendamentos */}
      <div className="bg-white rounded-[40px] border border-slate-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Data & Hora</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Diva / Cliente</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Serviços</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredAgendamentos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-20">
                      <CalendarIcon size={48} />
                      <p className="font-black uppercase tracking-widest text-xs">Nenhum agendamento encontrado</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAgendamentos.map((a: any) => {
                  const cliente = clientes.find((c: any) => c.id === a.clienteId);
                  const servicosNomes = a.servicosIds.map((id: string) => servicos.find((s: any) => s.id === id)?.nome).filter(Boolean);
                  
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                            <Clock size={18} />
                          </div>
                          <div>
                            <p className="font-black text-slate-900">{format(new Date(a.data), 'dd/MM/yyyy')}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{a.horaInicio}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-sm" style={{ color: config.primaryColor, backgroundColor: `${config.primaryColor}15` }}>
                            {cliente?.nome.charAt(0)}
                          </div>
                          <div>
                            <p className="font-black text-slate-900">{cliente?.nome || 'Diva não encontrada'}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{cliente?.telefone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {servicosNomes.map((nome: string, i: number) => (
                            <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-[9px] font-bold uppercase tracking-wider">
                              {nome}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <p className={`font-black text-slate-900 ${privacyMode ? 'mask-data' : ''}`}>
                          {formatCurrency(a.valorFinal || 0)}
                        </p>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border ${getStatusColor(a.status)}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          {a.status !== 'Cancelado' && a.status !== 'Concluído' && (
                            <div className="flex items-center">
                              {cancelingId === a.id ? (
                                <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200">
                                  <button 
                                    onClick={() => {
                                      setAgendamentos((prev: any) => prev.map((item: any) => item.id === a.id ? { ...item, status: 'Cancelado' } : item));
                                      setCancelingId(null);
                                    }}
                                    className="px-3 py-1.5 bg-rose-500 text-white text-[9px] font-black uppercase rounded-lg hover:bg-rose-600 transition-colors"
                                  >
                                    Confirmar
                                  </button>
                                  <button 
                                    onClick={() => setCancelingId(null)}
                                    className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg"
                                  >
                                    <XCircle size={14} />
                                  </button>
                                </div>
                              ) : (
                                <button 
                                  onClick={() => setCancelingId(a.id)}
                                  className="p-2 hover:bg-rose-50 rounded-lg text-rose-400 hover:text-rose-600 transition-all"
                                  title="Cancelar"
                                >
                                  <XCircle size={18} />
                                </button>
                              )}
                            </div>
                          )}
                          <button 
                            onClick={() => {
                              // Aqui poderíamos abrir um modal de edição, 
                              // mas como a lógica está na Agenda, vamos redirecionar
                              // e tentar passar o estado se possível, ou apenas mudar o módulo
                              setActiveModule('agenda');
                            }}
                            className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-primary transition-all"
                            title="Ver na Agenda / Reagendar"
                            style={{ '--hover-color': config.primaryColor } as any}
                          >
                            <CalendarIcon size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ListaAgendamentos;
