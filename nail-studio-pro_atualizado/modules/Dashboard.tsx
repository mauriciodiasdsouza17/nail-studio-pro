
import React, { useContext, useMemo } from 'react';
import { 
  Plus, Users, Calendar, FileText, Heart, 
  TrendingUp, Clock, AlertTriangle, ArrowRight,
  MessageCircle
} from 'lucide-react';
import { AppContext } from '../App';
import { formatCurrency, getWhatsAppLink } from '../utils/formatters';

const Dashboard: React.FC = () => {
  const { 
    setActiveModule, 
    privacyMode, 
    agendamentos = [], 
    clientes = [], 
    servicos = [], 
    produtos = [],
    config
  } = useContext(AppContext);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = useMemo(() => 
    agendamentos.filter((a: any) => a.data.split('T')[0] === todayStr), 
    [agendamentos, todayStr]
  );

  const dailyRevenue = useMemo(() => 
    todayAppointments
      .filter((a: any) => a.status === 'Concluído')
      .reduce((acc: number, cur: any) => acc + (cur.valorFinal || 0), 0),
    [todayAppointments]
  );

  const lowStockCount = useMemo(() => 
    produtos.filter((p: any) => p.estoqueAtual <= p.estoqueMinimo).length,
    [produtos]
  );

  const topClients = useMemo(() => {
    const counts: Record<string, number> = {};
    agendamentos
      .filter((a: any) => a.status === 'Concluído')
      .forEach((a: any) => {
        counts[a.clienteId] = (counts[a.clienteId] || 0) + 1;
      });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, count]) => ({
        cliente: clientes.find((c: any) => c.id === id),
        count
      }));
  }, [agendamentos, clientes]);

  const birthdayGirls = useMemo(() => {
    const currentMonth = new Date().getMonth() + 1;
    return clientes.filter((c: any) => {
      if (!c.nascimento) return false;
      const month = new Date(c.nascimento).getUTCMonth() + 1;
      return month === currentMonth;
    }).sort((a: any, b: any) => {
      const dayA = new Date(a.nascimento).getUTCDate();
      const dayB = new Date(b.nascimento).getUTCDate();
      return dayA - dayB;
    });
  }, [clientes]);

  const handleQuickAction = (module: string) => {
    setActiveModule(module);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Quick Actions */}
      <section>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button 
            onClick={() => handleQuickAction('agenda')} 
            className="flex items-center justify-between p-8 text-white rounded-[40px] hover:scale-[1.02] transition-all shadow-xl group relative overflow-hidden"
            style={{ backgroundColor: config.primaryColor }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <div className="flex items-center gap-5 relative z-10">
              <div className="p-4 bg-white/10 rounded-2xl group-hover:rotate-6 transition-transform"><Calendar /></div>
              <div className="text-left">
                <p className="font-serif italic text-2xl tracking-tight">Agendar Diva</p>
                <p className="text-[10px] text-white/40 uppercase font-black tracking-widest mt-1">Organizar Agenda</p>
              </div>
            </div>
            <Plus size={24} className="relative z-10 opacity-50 group-hover:opacity-100 transition-opacity" />
          </button>
          
          <button 
            onClick={() => handleQuickAction('clientes')} 
            className="flex items-center justify-between p-8 rounded-[40px] hover:scale-[1.02] transition-all shadow-lg group relative overflow-hidden"
            style={{ backgroundColor: config.secondaryColor, color: config.primaryColor }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-black/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <div className="flex items-center gap-5 relative z-10">
              <div className="p-4 bg-black/5 rounded-2xl group-hover:rotate-6 transition-transform"><Users /></div>
              <div className="text-left">
                <p className="font-serif italic text-2xl tracking-tight">Nova Cliente</p>
                <p className="text-[10px] opacity-40 uppercase font-black tracking-widest mt-1">Cadastrar Perfil</p>
              </div>
            </div>
            <Plus size={24} className="relative z-10 opacity-30 group-hover:opacity-100 transition-opacity" />
          </button>

          <button 
            onClick={() => handleQuickAction('recibos')} 
            className="flex items-center justify-between p-8 bg-white border border-slate-100 shadow-sm rounded-[40px] hover:scale-[1.02] transition-all group relative overflow-hidden"
          >
            <div className="flex items-center gap-5">
              <div className="p-4 bg-slate-50 text-slate-300 rounded-2xl group-hover:rotate-6 transition-transform"><FileText /></div>
              <div className="text-left">
                <p className="font-serif italic text-2xl text-[#0A1129] tracking-tight">Emitir Recibo</p>
                <p className="text-[10px] text-slate-300 uppercase font-black tracking-widest mt-1">Fluxo de Caixa</p>
              </div>
            </div>
            <Plus size={24} className="text-slate-200 group-hover:text-slate-400 transition-colors" />
          </button>
        </div>
      </section>

      {/* Stats row */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Faturamento Hoje</p>
             <div className="p-2 bg-green-50/50 text-green-500 rounded-xl"><TrendingUp size={14} /></div>
          </div>
          <p className={`text-4xl font-serif italic ${privacyMode ? 'mask-data' : ''}`} style={{ color: config.primaryColor }}>
            {formatCurrency(dailyRevenue)}
          </p>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Agendamentos</p>
             <div className="p-2 bg-blue-50/50 text-blue-500 rounded-xl"><Clock size={14} /></div>
          </div>
          <p className="text-4xl font-serif italic" style={{ color: config.primaryColor }}>{todayAppointments.length}</p>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Baixo Estoque</p>
             <div className="p-2 bg-amber-50/50 text-amber-500 rounded-xl"><AlertTriangle size={14} /></div>
          </div>
          <p className={`text-4xl font-serif italic ${lowStockCount > 0 ? 'text-red-400' : 'text-green-400'}`}>
            {lowStockCount}
          </p>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Total Clientes</p>
             <div className="p-2 bg-rose-50/50 text-rose-500 rounded-xl"><Heart size={14} /></div>
          </div>
          <p className="text-4xl font-serif italic" style={{ color: config.primaryColor }}>{clientes.length}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
        {/* Today's appointments list */}
        <section className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <div>
               <h3 className="font-serif italic text-2xl text-[#0A1129] tracking-tight">Hoje no Studio</h3>
               <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest mt-1">Atendimentos do dia</p>
            </div>
            <button onClick={() => setActiveModule('agenda')} className="px-5 py-2.5 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors">
              Ver Agenda
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto max-h-[500px] custom-scrollbar">
            {todayAppointments.length === 0 ? (
              <div className="p-20 text-center">
                <Calendar className="mx-auto mb-4 text-slate-200" size={48} />
                <p className="text-slate-400 font-medium">Nenhum atendimento para hoje.</p>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-[10px] uppercase text-slate-400 font-black tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Hora</th>
                    <th className="px-8 py-4">Diva</th>
                    <th className="px-8 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {todayAppointments.map((a: any) => {
                    const client = clientes.find((c: any) => c.id === a.clienteId);
                    return (
                      <tr key={a.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-8 py-6 font-black text-primary text-lg tracking-tighter">{a.horaInicio}</td>
                        <td className="px-8 py-6">
                          <p className={`font-black text-primary tracking-tight ${privacyMode ? 'mask-data' : ''}`}>{client?.nome || 'Não encontrado'}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{a.servicosIds.length} serviços</p>
                        </td>
                        <td className="px-8 py-6 text-right sm:text-left">
                          <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest ${
                            a.status === 'Agendado' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                            a.status === 'Concluído' ? 'bg-green-50 text-green-600 border border-green-100' :
                            'bg-slate-100 text-slate-500'
                          }`}>
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <div className="space-y-8">
          {/* Top 3 Clients */}
          <section className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-8">
            <h3 className="font-serif italic text-2xl text-[#0A1129] mb-6 tracking-tight">Divas em Destaque</h3>
            <div className="space-y-4">
              {topClients.length === 0 ? (
                <p className="text-slate-300 text-sm italic">Os dados aparecerão após os primeiros atendimentos.</p>
              ) : (
                topClients.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-5 bg-slate-50/30 rounded-3xl border border-slate-100/50">
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-10 h-10 rounded-2xl flex items-center justify-center font-serif italic text-lg"
                        style={{ backgroundColor: idx === 0 ? config.secondaryColor : '#f8fafc', color: config.primaryColor }}
                      >
                        {idx + 1}
                      </div>
                      <div>
                        <p className={`font-bold text-primary tracking-tight ${privacyMode ? 'mask-data' : ''}`}>{item.cliente?.nome}</p>
                        <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">{item.count} visitas este mês</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Birthdays */}
          <section className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-8">
            <h3 className="font-serif italic text-2xl text-[#0A1129] mb-6 tracking-tight">Aniversariantes</h3>
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {birthdayGirls.length === 0 ? (
                <p className="text-slate-300 text-sm italic font-medium">Nenhum aniversário este mês.</p>
              ) : (
                birthdayGirls.map((c: any) => (
                  <div key={c.id} className="flex items-center justify-between p-5 bg-slate-50/30 rounded-3xl border border-slate-100/50 group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-rose-300 shadow-sm group-hover:rotate-12 transition-transform">
                        <Heart size={20} />
                      </div>
                      <div>
                        <p className={`font-bold text-primary tracking-tight ${privacyMode ? 'mask-data' : ''}`}>{c.nome}</p>
                        <p className="text-[10px] text-rose-400 font-black uppercase tracking-widest mt-0.5">Dia {new Date(c.nascimento).getUTCDate()}</p>
                      </div>
                    </div>
                    <a 
                      href={getWhatsAppLink(c.telefone, `Olá ${c.nome}! Passando para desejar um feliz aniversário e te enviar um mimo especial aqui do studio. Parabéns pelo seu dia! 🥂💅`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-white text-green-400 rounded-2xl shadow-sm hover:scale-110 transition-all"
                      title="Enviar Parabéns"
                    >
                      <MessageCircle size={20} />
                    </a>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
