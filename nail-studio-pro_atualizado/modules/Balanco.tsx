
import React, { useContext, useState, useMemo } from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, Calendar, 
  Plus, Trash2, AlertCircle, CheckCircle2, 
  ArrowUpRight, ArrowDownRight, PieChart, Filter
} from 'lucide-react';
import { AppContext } from '../App';
import { formatCurrency } from '../utils/formatters';
import { Despesa, Lote, Produto, Agendamento } from '../types';

const CATEGORIAS_DESPESA = [
  'Aluguel',
  'Luz',
  'Água',
  'Internet',
  'Manutenção',
  'Equipamentos',
  'Mercado (Café/Bolachas)',
  'Marketing',
  'Impostos',
  'Outros'
];

const Balanco: React.FC = () => {
  const { 
    agendamentos = [], 
    produtos = [], 
    despesas = [], 
    setDespesas, 
    config 
  } = useContext(AppContext);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Despesa>>({
    descricao: '',
    valor: 0,
    data: new Date().toISOString().split('T')[0],
    categoria: 'Outros',
    recorrente: false
  });

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);
  }, []);

  const financialData = useMemo(() => {
    // 1. Revenue (Faturamento)
    const revenue = agendamentos.reduce((acc: number, ag: Agendamento) => {
      const date = new Date(ag.data);
      if (
        date.getMonth() === selectedMonth && 
        date.getFullYear() === selectedYear && 
        ag.status === 'Concluído'
      ) {
        return acc + (ag.valorFinal || 0);
      }
      return acc;
    }, 0);

    // 2. Inventory Costs (Custos de Estoque - Lotes adicionados no mês)
    const inventoryCosts = produtos.reduce((acc: number, prod: Produto) => {
      const monthLotes = (prod.lotes || []).reduce((lAcc: number, lote: Lote) => {
        const date = new Date(lote.dataEntrada);
        if (date.getMonth() === selectedMonth && date.getFullYear() === selectedYear) {
          return lAcc + (lote.quantidade * lote.custoUnitario);
        }
        return lAcc;
      }, 0);
      return acc + monthLotes;
    }, 0);

    // 3. Expenses (Despesas do mês + Recorrentes)
    const monthlyExpenses = despesas.filter((d: Despesa) => {
      const date = new Date(d.data);
      // Se for recorrente, aparece em todos os meses (considerando que a data de início é anterior ou igual ao mês selecionado)
      if (d.recorrente) {
        const startDate = new Date(d.data);
        const selectedDate = new Date(selectedYear, selectedMonth, 1);
        return startDate <= new Date(selectedYear, selectedMonth, 31);
      }
      return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
    });

    const totalExpenses = monthlyExpenses.reduce((acc: number, d: Despesa) => acc + d.valor, 0);

    return {
      revenue,
      inventoryCosts,
      totalExpenses,
      monthlyExpenses,
      netProfit: revenue - inventoryCosts - totalExpenses
    };
  }, [agendamentos, produtos, despesas, selectedMonth, selectedYear]);

  const handleSaveExpense = () => {
    if (!formData.descricao || !formData.valor) return;
    const newExpense = {
      ...formData,
      id: crypto.randomUUID(),
    } as Despesa;
    setDespesas((prev: Despesa[]) => [...prev, newExpense]);
    setIsModalOpen(false);
    setFormData({
      descricao: '',
      valor: 0,
      data: new Date().toISOString().split('T')[0],
      categoria: 'Outros',
      recorrente: false
    });
  };

  const handleDeleteExpense = (id: string) => {
    setDespesas((prev: Despesa[]) => prev.filter(d => d.id !== id));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="font-serif italic text-3xl sm:text-4xl text-[#0A1129] tracking-tight">Balanço Financeiro</h2>
          <p className="text-slate-400 text-sm mt-1">Acompanhe a saúde financeira do seu studio</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-2 rounded-[32px] border border-slate-100 shadow-sm w-full md:w-auto overflow-x-auto">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="bg-transparent px-4 py-2 outline-none font-bold text-slate-600 text-sm flex-1 md:flex-none"
          >
            {months.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-transparent px-4 py-2 outline-none font-bold text-slate-600 text-sm border-l flex-1 md:flex-none"
          >
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 sm:p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Faturamento Total</p>
              <div className="p-3 bg-emerald-50 text-emerald-500 rounded-2xl"><ArrowUpRight size={20} /></div>
            </div>
            <p className="text-3xl sm:text-4xl font-serif italic text-emerald-600">{formatCurrency(financialData.revenue)}</p>
            <p className="text-[10px] text-slate-300 mt-2 font-bold">Serviços concluídos no mês</p>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Saídas Totais</p>
              <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl"><ArrowDownRight size={20} /></div>
            </div>
            <p className="text-3xl sm:text-4xl font-serif italic text-rose-600">{formatCurrency(financialData.totalExpenses + financialData.inventoryCosts)}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
              <p className="text-[9px] text-slate-300 font-bold uppercase whitespace-nowrap">Estoque: {formatCurrency(financialData.inventoryCosts)}</p>
              <p className="text-[9px] text-slate-300 font-bold uppercase whitespace-nowrap">Despesas: {formatCurrency(financialData.totalExpenses)}</p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-[40px] shadow-xl relative overflow-hidden group text-white" style={{ backgroundColor: financialData.netProfit >= 0 ? config.primaryColor : '#ef4444' }}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">Resultado Líquido</p>
              <div className="p-3 bg-white/10 rounded-2xl"><PieChart size={20} /></div>
            </div>
            <p className="text-3xl sm:text-4xl font-serif italic">{formatCurrency(financialData.netProfit)}</p>
            <p className="text-[10px] text-white/40 mt-2 font-bold uppercase tracking-widest">
              {financialData.netProfit >= 0 ? 'Lucro do Período' : 'Prejuízo do Período'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Expenses List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="font-serif italic text-2xl text-[#0A1129]">Lançamentos de Despesas</h3>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 text-white rounded-2xl font-bold text-sm shadow-lg hover:opacity-90 transition-all"
              style={{ backgroundColor: config.primaryColor }}
            >
              <Plus size={18} /> Lançar Gasto
            </button>
          </div>

          <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-50">
                    <th className="px-8 py-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">Descrição</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">Categoria</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">Data</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">Valor</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-300 uppercase tracking-widest"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {financialData.monthlyExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-8 py-12 text-center text-slate-300 italic text-sm">
                        Nenhuma despesa lançada para este período.
                      </td>
                    </tr>
                  ) : (
                    financialData.monthlyExpenses.map((d: Despesa) => (
                      <tr key={d.id} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-700">{d.descricao}</span>
                            {d.recorrente && (
                              <span className="px-2 py-0.5 bg-blue-50 text-blue-400 text-[8px] font-black uppercase rounded-full">Recorrente</span>
                            )}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-xs text-slate-400 font-medium">{d.categoria}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-xs text-slate-400">{new Date(d.data).toLocaleDateString()}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="font-black text-rose-500">{formatCurrency(d.valor)}</span>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <button 
                            onClick={() => handleDeleteExpense(d.id)}
                            className="p-2 text-slate-200 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <section className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
            <h3 className="font-serif italic text-2xl text-[#0A1129] mb-6 tracking-tight">Custos de Estoque</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Estes valores são calculados automaticamente a partir dos novos lotes adicionados no módulo de Estoque durante este mês.
            </p>
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Total em Reposições</p>
              <p className="text-3xl font-serif italic text-[#0A1129]">{formatCurrency(financialData.inventoryCosts)}</p>
            </div>
          </section>

          <section className="bg-amber-50 p-8 rounded-[40px] border border-amber-100">
            <div className="flex items-center gap-3 text-amber-600 mb-4">
              <AlertCircle size={20} />
              <h4 className="font-bold text-sm uppercase tracking-widest">Dica Financeira</h4>
            </div>
            <p className="text-xs text-amber-700/70 leading-relaxed">
              Manter o controle de despesas recorrentes ajuda a prever o faturamento mínimo necessário para cobrir os custos fixos do seu studio.
            </p>
          </section>
        </div>
      </div>

      {/* Modal Lançar Despesa */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="p-8 text-white" style={{ backgroundColor: config.primaryColor }}>
              <h3 className="font-serif italic text-2xl">Lançar Novo Gasto</h3>
              <p className="text-[10px] text-white/50 uppercase font-black tracking-widest mt-1">Registro de saída financeira</p>
            </div>
            <div className="p-6 sm:p-8 space-y-4">
               <div>
                 <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Descrição</label>
                 <input 
                   type="text" 
                   placeholder="Ex: Aluguel, Luz, Café..." 
                   value={formData.descricao} 
                   onChange={(e) => setFormData({...formData, descricao: e.target.value})}
                   className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all"
                 />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Valor (R$)</label>
                    <input 
                      type="number" 
                      value={formData.valor === 0 ? '' : formData.valor} 
                      onChange={(e) => setFormData({...formData, valor: Number(e.target.value)})}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all font-serif italic text-lg"
                      placeholder="0,00"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Data</label>
                    <input 
                      type="date" 
                      value={formData.data} 
                      onChange={(e) => setFormData({...formData, data: e.target.value})}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all"
                    />
                  </div>
               </div>
               <div>
                 <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Categoria</label>
                 <select 
                   value={formData.categoria} 
                   onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                   className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all"
                 >
                   {CATEGORIAS_DESPESA.map(c => <option key={c} value={c}>{c}</option>)}
                 </select>
               </div>
               <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer" onClick={() => setFormData({...formData, recorrente: !formData.recorrente})}>
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${formData.recorrente ? 'bg-emerald-500 text-white' : 'bg-white border border-slate-200 text-transparent'}`}>
                    <CheckCircle2 size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-600">Despesa Recorrente</p>
                    <p className="text-[10px] text-slate-400">Repetir automaticamente todos os meses</p>
                  </div>
               </div>
            </div>
            <div className="p-6 sm:p-8 border-t border-slate-50 flex flex-wrap sm:flex-nowrap gap-4">
               <button 
                 onClick={handleSaveExpense} 
                 className="flex-1 py-4 text-white rounded-2xl font-black shadow-lg hover:opacity-90 transition-opacity"
                 style={{ backgroundColor: config.primaryColor }}
               >
                 Confirmar Lançamento
               </button>
               <button onClick={() => setIsModalOpen(false)} className="px-6 py-4 text-slate-300 font-bold">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Balanco;
