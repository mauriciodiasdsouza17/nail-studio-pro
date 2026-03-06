
import React, { useContext, useState, useMemo } from 'react';
import { 
  FileText, Search, Printer, CheckCircle, 
  X, MessageCircle, DollarSign, Tag, Calculator
} from 'lucide-react';
import { AppContext } from '../App';
import { formatCurrency, formatDate, formatDateTime, getWhatsAppLink } from '../utils/formatters';

const Recibos: React.FC = () => {
  const { agendamentos, clientes, servicos, config, privacyMode } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAtendimento, setSelectedAtendimento] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form para emissão
  const [reciboData, setReciboData] = useState({
    formaPagamento: 'Pix',
    desconto: 0,
    tipoDesconto: 'BRL', // 'BRL' ou 'PERC'
    taxaCartao: 0
  });

  const concludedAgendamentos = useMemo(() => {
    return agendamentos
      .filter((a: any) => a.status === 'Concluído')
      .filter((a: any) => {
        const client = clientes.find((c: any) => c.id === a.clienteId);
        return client?.nome.toLowerCase().includes(searchTerm.toLowerCase());
      })
      .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  }, [agendamentos, clientes, searchTerm]);

  // Função central para calcular os totais somando os serviços do catálogo
  const calculateTotals = (atendimento: any) => {
    if (!atendimento) return { subtotal: 0, desc: 0, taxa: 0, totalFinal: 0 };

    // Soma dos preços vigentes dos serviços vinculados
    const subtotalServicos = atendimento.servicosIds.reduce((acc: number, sid: string) => {
      const s = servicos.find((serv: any) => serv.id === sid);
      return acc + (s?.precoVigente || 0);
    }, 0);

    // Soma dos serviços adicionais
    const subtotalAdicionais = (atendimento.servicosAdicionais || []).reduce((acc: number, extra: any) => {
      return acc + (extra.valor || 0);
    }, 0);

    const subtotal = subtotalServicos + subtotalAdicionais;

    let desc = reciboData.desconto;
    if (reciboData.tipoDesconto === 'PERC') desc = (subtotal * reciboData.desconto) / 100;
    
    const totalDescontado = subtotal - desc;
    const taxa = (totalDescontado * reciboData.taxaCartao) / 100;
    const totalFinal = totalDescontado + taxa;

    return { subtotal, desc, taxa, totalFinal };
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-top-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="bg-white/50 p-4 rounded-3xl border border-slate-200">
          <p className="text-slate-500 font-medium text-sm flex items-center gap-2">
            <Calculator size={18} className="text-secondary" style={{ color: config.secondaryColor }} />
            O sistema soma automaticamente os serviços para o total do recibo.
          </p>
        </div>
        <div className="relative group flex-1 md:max-w-md w-full">
           <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
           <input 
              type="text" 
              placeholder="Pesquisar Diva..." 
              className="pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[32px] w-full outline-none focus:ring-4 focus:ring-secondary/10 shadow-sm transition-all text-sm font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px] md:min-w-0">
             <thead className="bg-slate-50/50 text-[10px] uppercase text-slate-400 font-black tracking-[0.2em]">
                <tr>
                   <th className="px-6 md:px-10 py-8">Data Atendimento</th>
                   <th className="px-6 md:px-10 py-8">Diva Atendida</th>
                   <th className="px-6 md:px-10 py-8 text-right">Valor Total Previsto</th>
                   <th className="px-6 md:px-10 py-8 text-center">Ação Profissional</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-50 text-sm">
                {concludedAgendamentos.length === 0 ? (
                  <tr><td colSpan={4} className="px-10 py-32 text-center text-slate-300 italic font-bold">Nenhum atendimento finalizado pronto para faturamento.</td></tr>
                ) : (
                  concludedAgendamentos.map((a: any) => {
                    const client = clientes.find((c: any) => c.id === a.clienteId);
                    const { subtotal } = calculateTotals(a);
                    return (
                      <tr key={a.id} className="hover:bg-slate-50/50 transition-colors group">
                         <td className="px-6 md:px-10 py-8">
                            <p className="font-black text-primary" style={{ color: config.primaryColor }}>{formatDate(a.data)}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{a.horaInicio}</p>
                         </td>
                         <td className={`px-6 md:px-10 py-8 font-black text-slate-700 ${privacyMode ? 'mask-data' : ''}`}>{client?.nome}</td>
                         <td className={`px-6 md:px-10 py-8 text-right font-black text-xl tracking-tighter ${privacyMode ? 'mask-data' : ''}`} style={{ color: config.secondaryColor }}>
                           {formatCurrency(subtotal)}
                         </td>
                         <td className="px-6 md:px-10 py-8 text-center">
                            <button 
                              onClick={() => { setSelectedAtendimento(a); setIsModalOpen(true); }}
                              className="px-4 md:px-8 py-3 md:py-4 bg-primary text-white rounded-[24px] text-[10px] uppercase font-black tracking-widest hover:scale-105 shadow-xl transition-all"
                              style={{ backgroundColor: config.primaryColor }}
                            >
                              Emitir Recibo
                            </button>
                         </td>
                      </tr>
                    );
                  })
                )}
             </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && selectedAtendimento && (
        <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
           <div className="bg-white rounded-[48px] w-full max-w-6xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-500">
              <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-2">
                 
                 {/* Left: Configurações */}
                 <div className="p-6 sm:p-10 lg:p-14 space-y-8 sm:space-y-12 bg-slate-50/50 border-r">
                    <div className="flex justify-between items-center">
                       <div>
                          <h3 className="text-4xl font-black text-primary tracking-tighter" style={{ color: config.primaryColor }}>Faturamento</h3>
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Configurações de Pagamento</p>
                       </div>
                       <button onClick={() => setIsModalOpen(false)} className="p-4 hover:bg-slate-200 rounded-full transition-colors"><X /></button>
                    </div>

                    <div className="space-y-10">
                       <div className="space-y-4">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Método Escolhido</label>
                          <div className="grid grid-cols-2 gap-3">
                             {['Pix', 'Dinheiro', 'Cartão Crédito', 'Cartão Débito'].map(method => (
                               <button 
                                 key={method}
                                 onClick={() => setReciboData({...reciboData, formaPagamento: method})}
                                 className={`p-4 rounded-[20px] text-xs font-black uppercase tracking-widest border-2 transition-all ${
                                   reciboData.formaPagamento === method 
                                     ? 'bg-primary text-white border-primary shadow-lg' 
                                     : 'bg-white border-transparent text-slate-400 hover:border-slate-200'
                                 }`}
                                 style={reciboData.formaPagamento === method ? { backgroundColor: config.primaryColor, borderColor: config.primaryColor } : {}}
                               >
                                 {method}
                               </button>
                             ))}
                          </div>
                       </div>

                       <div className="grid grid-cols-2 gap-8">
                          <div className="space-y-4">
                             <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Valor do Desconto</label>
                             <div className="relative">
                               <input 
                                  type="number" 
                                  value={reciboData.desconto}
                                  onChange={(e) => setReciboData({...reciboData, desconto: Number(e.target.value)})}
                                  className="w-full p-5 bg-white border-2 border-transparent rounded-[24px] outline-none focus:border-secondary shadow-sm font-black text-lg transition-all"
                                  placeholder="0.00"
                               />
                               <Tag className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-200" size={20} />
                             </div>
                          </div>
                          <div className="space-y-4">
                             <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tipo de Desconto</label>
                             <select 
                                value={reciboData.tipoDesconto}
                                onChange={(e) => setReciboData({...reciboData, tipoDesconto: e.target.value})}
                                className="w-full p-5 bg-white border-2 border-transparent rounded-[24px] outline-none focus:border-secondary shadow-sm font-black text-lg transition-all appearance-none"
                             >
                                <option value="BRL">R$ (Reais)</option>
                                <option value="PERC">% (Porcentagem)</option>
                             </select>
                          </div>
                       </div>

                       {reciboData.formaPagamento.includes('Cartão') && (
                          <div className="p-8 bg-amber-50 rounded-[32px] border border-amber-100 animate-in slide-in-from-top-4">
                             <label className="block text-[10px] font-black text-amber-600 uppercase tracking-widest mb-4">Repasse de Taxa da Máquina (%)</label>
                             <input 
                                type="text" 
                                inputMode="decimal"
                                value={reciboData.taxaCartao === 0 ? '' : reciboData.taxaCartao.toString()}
                                onChange={(e) => {
                                  const val = e.target.value.replace(',', '.');
                                  if (val === '' || !isNaN(Number(val))) {
                                    setReciboData({...reciboData, taxaCartao: val === '' ? 0 : Number(val)});
                                  }
                                }}
                                className="w-full p-5 bg-white border-2 border-transparent rounded-[24px] outline-none focus:border-amber-400 font-black text-xl transition-all"
                                placeholder="0.0"
                             />
                          </div>
                       )}
                    </div>

                    <div className="p-10 text-white rounded-[40px] space-y-4 shadow-2xl relative overflow-hidden" style={{ backgroundColor: config.primaryColor }}>
                        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-24 -mt-24"></div>
                        {(() => {
                          const { subtotal, desc, taxa, totalFinal } = calculateTotals(selectedAtendimento);
                          return (
                            <>
                              <div className="flex justify-between text-[11px] uppercase font-black tracking-[0.2em] text-white/40"><span>Subtotal Atendimento</span> <span>{formatCurrency(subtotal)}</span></div>
                              <div className="flex justify-between text-[11px] uppercase font-black tracking-[0.2em] text-white/40"><span>Desconto Aplicado</span> <span className="text-secondary" style={{ color: config.secondaryColor }}>- {formatCurrency(desc)}</span></div>
                              {taxa > 0 && <div className="flex justify-between text-[11px] uppercase font-black tracking-[0.2em] text-white/40"><span>Taxas Adicionais</span> <span>+ {formatCurrency(taxa)}</span></div>}
                              <div className="pt-8 mt-6 border-t border-white/10 flex justify-between items-end">
                                 <div>
                                    <p className="text-[10px] uppercase font-black tracking-widest text-secondary mb-1" style={{ color: config.secondaryColor }}>Total a ser Pago</p>
                                    <span className="text-5xl font-black tracking-tighter">{formatCurrency(totalFinal)}</span>
                                 </div>
                                 <CheckCircle className="text-secondary opacity-20" size={60} style={{ color: config.secondaryColor }} />
                              </div>
                            </>
                          );
                        })()}
                    </div>
                 </div>

                 {/* Right: Preview do Recibo (Professional Design) */}
                 <div className="p-6 sm:p-10 lg:p-16 space-y-10 sm:space-y-14 bg-white" id="receipt-preview">
                    <div className="flex items-start justify-between">
                       <div className="space-y-1">
                          <h1 className="text-4xl font-black tracking-tighter" style={{ color: config.primaryColor }}>{config.nome}</h1>
                          <p className="text-[10px] text-slate-300 font-black uppercase tracking-[0.5em]">Luxury Nails Experience</p>
                       </div>
                       {config.logoUrl ? (
                          <img src={config.logoUrl} className="w-28 h-28 object-contain p-4 rounded-[32px] bg-slate-50" />
                       ) : (
                          <div className="w-24 h-24 rounded-[32px] bg-secondary text-primary flex items-center justify-center font-black text-4xl" style={{ backgroundColor: config.secondaryColor, color: config.primaryColor }}>
                             {config.nome.charAt(0)}
                          </div>
                       )}
                    </div>

                    <div className="grid grid-cols-2 gap-12 text-sm">
                       <div className="space-y-4">
                          <p className="text-[10px] text-slate-300 font-black uppercase tracking-widest">Diva / Cliente</p>
                          <div>
                            <p className="font-black text-2xl text-primary tracking-tight" style={{ color: config.primaryColor }}>{clientes.find((c: any) => c.id === selectedAtendimento.clienteId)?.nome}</p>
                            <p className="text-slate-400 font-bold mt-1">{clientes.find((c: any) => c.id === selectedAtendimento.clienteId)?.telefone}</p>
                          </div>
                       </div>
                       <div className="text-right space-y-4">
                          <p className="text-[10px] text-slate-300 font-black uppercase tracking-widest">Data de Emissão</p>
                          <div>
                            <p className="font-black text-xl text-primary" style={{ color: config.primaryColor }}>{formatDateTime(new Date().toISOString())}</p>
                            <p className="text-[10px] text-slate-300 font-black uppercase tracking-widest mt-1">Doc: #{selectedAtendimento.id.slice(0, 8).toUpperCase()}</p>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-8">
                       <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] border-b border-slate-50 pb-4">Detalhamento dos Serviços</p>
                       <div className="space-y-4">
                          {selectedAtendimento.servicosIds.map((sid: string) => {
                             const s = servicos.find((serv: any) => serv.id === sid);
                             return (
                               <div key={sid} className="flex justify-between items-center group">
                                  <div className="flex items-center gap-3">
                                     <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: config.secondaryColor }}></div>
                                     <span className="font-bold text-primary text-lg" style={{ color: config.primaryColor }}>{s?.nome}</span>
                                  </div>
                                  <span className="font-black text-slate-400">{formatCurrency(s?.precoVigente || 0)}</span>
                               </div>
                             );
                          })}
                          {selectedAtendimento.servicosAdicionais?.map((extra: any) => (
                               <div key={extra.id} className="flex justify-between items-center group">
                                  <div className="flex items-center gap-3">
                                     <div className="w-1.5 h-1.5 rounded-full bg-amber-400"></div>
                                     <span className="font-bold text-primary text-lg" style={{ color: config.primaryColor }}>{extra.descricao} <span className="text-[10px] text-amber-500 uppercase ml-2">(Extra)</span></span>
                                  </div>
                                  <span className="font-black text-slate-400">{formatCurrency(extra.valor || 0)}</span>
                               </div>
                          ))}
                       </div>
                    </div>

                    <div className="p-10 bg-slate-50 rounded-[40px] border border-slate-100 flex justify-between items-center">
                       <div>
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Pagamento via {reciboData.formaPagamento}</p>
                          <p className="text-3xl font-black tracking-tighter" style={{ color: config.primaryColor }}>{formatCurrency(calculateTotals(selectedAtendimento).totalFinal)}</p>
                       </div>
                       <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm">
                          <DollarSign className="text-secondary" size={32} style={{ color: config.secondaryColor }} />
                       </div>
                    </div>

                    <div className="text-center pt-6 space-y-3">
                      <p className="text-xs text-slate-300 italic font-medium">"Unhas incríveis não acontecem por acaso, acontecem com agendamento."</p>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em]">Obrigada pela visita!</p>
                    </div>
                 </div>
              </div>

              {/* Actions Footer */}
              <div className="p-6 sm:p-12 bg-slate-50 border-t flex flex-wrap gap-4">
                 <button 
                   onClick={() => {
                      const client = clientes.find((c: any) => c.id === selectedAtendimento.clienteId);
                      const total = formatCurrency(calculateTotals(selectedAtendimento).totalFinal);
                      const servicosList = selectedAtendimento.servicosIds.map((sid: string) => servicos.find((s: any) => s.id === sid)?.nome).join(', ');
                      const extrasList = (selectedAtendimento.servicosAdicionais || []).map((e: any) => e.descricao).join(', ');
                      
                      let msg = `Oi ${client?.nome}! ✨💅\n\nAcabei de processar seu recibo de hoje aqui no *${config.nome}*.\n\n*Serviços:* ${servicosList}`;
                      if (extrasList) msg += `\n*Extras:* ${extrasList}`;
                      msg += `\n*Total:* ${total}\n*Forma:* ${reciboData.formaPagamento}\n\nObrigada por escolher o melhor para suas unhas! Mal posso esperar para o próximo atendimento. 🥂💖`;
                      
                      window.open(getWhatsAppLink(client?.telefone || '', msg), '_blank');
                   }}
                   className="flex-1 py-6 bg-green-600 text-white rounded-[28px] font-black text-xl flex items-center justify-center gap-4 hover:bg-green-700 shadow-2xl transition-all"
                 >
                    <MessageCircle size={28} /> Enviar no WhatsApp
                 </button>
                 <button 
                   onClick={() => window.print()}
                   className="px-12 py-6 text-white rounded-[28px] font-black flex items-center justify-center gap-3 shadow-xl transition-all hover:opacity-90"
                   style={{ backgroundColor: config.primaryColor }}
                 >
                    <Printer size={24} /> Imprimir
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Recibos;
