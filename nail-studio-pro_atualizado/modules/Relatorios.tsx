
import React, { useContext, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Download, TrendingUp, Users, Calendar, Briefcase } from 'lucide-react';
import { AppContext } from '../App';
import { formatCurrency } from '../utils/formatters';

const Relatorios: React.FC = () => {
  const { agendamentos = [], servicos = [], clientes = [], privacyMode } = useContext(AppContext);

  const stats = useMemo(() => {
    const concluded = agendamentos.filter((a: any) => a.status === 'Concluído');
    const revenue = concluded.reduce((acc: number, cur: any) => acc + (cur.valorFinal || 0), 0);
    const avgTicket = concluded.length > 0 ? revenue / concluded.length : 0;
    const canceled = agendamentos.filter((a: any) => a.status === 'Cancelado' || a.status === 'Não compareceu').length;

    return { revenue, concludedCount: concluded.length, avgTicket, canceled };
  }, [agendamentos]);

  // Data for charts
  const servicesChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    agendamentos.filter((a: any) => a.status === 'Concluído').forEach((a: any) => {
      a.servicosIds.forEach((sid: string) => {
        const s = servicos.find((ser: any) => ser.id === sid);
        if (s) counts[s.nome] = (counts[s.nome] || 0) + 1;
      });
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [agendamentos, servicos]);

  const COLORS = ['#0A1129', '#DDBA78', '#6366f1', '#f43f5e', '#10b981'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
         <div>
            <h3 className="text-xl sm:text-2xl font-black text-[#0A1129]">Balanço & KPIs</h3>
            <p className="text-gray-400 text-sm">Dados acumulados de toda a operação.</p>
         </div>
         <button className="w-full sm:w-auto p-4 bg-white border rounded-2xl flex items-center justify-center gap-2 font-bold text-sm shadow-sm hover:bg-gray-50">
           <Download size={18} /> Exportar Excel
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <div className="bg-[#0A1129] text-white p-6 rounded-[32px] shadow-xl">
            <p className="text-xs font-bold text-white/50 uppercase mb-1">Faturamento Total</p>
            <p className={`text-2xl font-black text-[#DDBA78] ${privacyMode ? 'mask-data' : ''}`}>{formatCurrency(stats.revenue)}</p>
            <TrendingUp className="mt-4 text-green-400" size={20} />
         </div>
         <div className="bg-white p-6 rounded-[32px] border shadow-sm">
            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Ticket Médio</p>
            <p className={`text-2xl font-black text-[#0A1129] ${privacyMode ? 'mask-data' : ''}`}>{formatCurrency(stats.avgTicket)}</p>
         </div>
         <div className="bg-white p-6 rounded-[32px] border shadow-sm">
            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Atendimentos</p>
            <p className="text-2xl font-black text-[#0A1129]">{stats.concludedCount}</p>
         </div>
         <div className="bg-white p-6 rounded-[32px] border shadow-sm">
            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Perdas (Cancel/NoShow)</p>
            <p className="text-2xl font-black text-red-500">{stats.canceled}</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div className="bg-white p-8 rounded-[40px] border shadow-sm">
            <h4 className="font-bold text-lg mb-8">Serviços Mais Realizados</h4>
            <div className="h-80">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={servicesChartData}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                     <YAxis axisLine={false} tickLine={false} fontSize={12} />
                     <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                     <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                        {servicesChartData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                     </Bar>
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="bg-white p-8 rounded-[40px] border shadow-sm flex flex-col">
            <h4 className="font-bold text-lg mb-8">Mix de Serviços (%)</h4>
            <div className="h-80 flex-1">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie
                        data={servicesChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                     >
                        {servicesChartData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                     </Pie>
                     <Tooltip />
                  </PieChart>
               </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
               {servicesChartData.slice(0, 4).map((entry, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs font-medium">
                     <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[idx % COLORS.length]}}></div>
                     <span className="truncate">{entry.name}</span>
                  </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
};

export default Relatorios;
