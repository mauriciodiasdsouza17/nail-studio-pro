
import React, { useContext, useState, useMemo } from 'react';
import { Package, Plus, Search, AlertTriangle, TrendingUp, TrendingDown, Edit3, Trash2, History, Minus } from 'lucide-react';
import { AppContext } from '../App';
import { Produto, Lote } from '../types';
import { formatCurrency } from '../utils/formatters';
import { CATEGORIAS_PRODUTO } from '../constants';

const Estoque: React.FC = () => {
  const { produtos = [], setProdutos, config } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [selectedProdutoId, setSelectedProdutoId] = useState<string | null>(null);
  const [batchData, setBatchData] = useState({ quantidade: 0, custo: 0, data: new Date().toISOString().split('T')[0] });
  const [consumeData, setConsumeData] = useState({ id: '', amount: 0 });
  const [isConsumeModalOpen, setIsConsumeModalOpen] = useState(false);

  const [formData, setFormData] = useState<Partial<Produto>>({
    id: '', nome: '', marca: '', categoria: 'Géis', unidade: 'un', custoMedio: 0, estoqueAtual: 0, estoqueMinimo: 5, lotes: []
  });

  const filteredProdutos = useMemo(() => {
    return produtos.filter((p: any) => 
      p.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.marca.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [produtos, searchTerm]);

  const handleSave = () => {
    if (!formData.nome || !formData.categoria) return;
    const newProd = { 
      ...formData, 
      id: formData.id || crypto.randomUUID(),
      lotes: formData.lotes || []
    } as Produto;
    
    if (formData.id) {
      setProdutos(prev => prev.map(p => p.id === formData.id ? newProd : p));
    } else {
      setProdutos(prev => [...prev, newProd]);
    }
    setIsModalOpen(false);
  };

  const handleAddBatch = () => {
    if (!selectedProdutoId || batchData.quantidade <= 0) return;
    
    setProdutos(prev => prev.map(p => {
      if (p.id === selectedProdutoId) {
        const newBatch: Lote = {
          id: crypto.randomUUID(),
          dataEntrada: new Date(batchData.data + 'T12:00:00').toISOString(),
          quantidade: batchData.quantidade,
          custoUnitario: batchData.custo
        };
        const updatedLotes = [...(p.lotes || []), newBatch];
        const totalEstoque = updatedLotes.reduce((acc, l) => acc + l.quantidade, 0);
        const totalCusto = updatedLotes.reduce((acc, l) => acc + (l.quantidade * l.custoUnitario), 0);
        
        return {
          ...p,
          lotes: updatedLotes,
          estoqueAtual: totalEstoque,
          custoMedio: totalEstoque > 0 ? totalCusto / totalEstoque : p.custoMedio
        };
      }
      return p;
    }));
    
    setIsBatchModalOpen(false);
    setBatchData({ quantidade: 0, custo: 0, data: new Date().toISOString().split('T')[0] });
  };

  const handleConsume = () => {
    if (!consumeData.id || consumeData.amount <= 0) return;
    
    setProdutos(prev => prev.map(p => {
      if (p.id === consumeData.id) {
        let remaining = consumeData.amount;
        // LIFO logic: reverse batches to take from the newest first
        const reversedLotes = [...(p.lotes || [])].reverse();
        
        const updatedLotes = reversedLotes.map(lote => {
          if (remaining <= 0) return lote;
          const toTake = Math.min(lote.quantidade, remaining);
          remaining -= toTake;
          return { ...lote, quantidade: lote.quantidade - toTake };
        }).filter(l => l.quantidade > 0).reverse(); // Remove empty and restore order
        
        const totalEstoque = updatedLotes.reduce((acc, l) => acc + l.quantidade, 0);
        const totalCusto = updatedLotes.reduce((acc, l) => acc + (l.quantidade * l.custoUnitario), 0);
        
        return {
          ...p,
          lotes: updatedLotes,
          estoqueAtual: totalEstoque,
          custoMedio: totalEstoque > 0 ? totalCusto / totalEstoque : p.custoMedio
        };
      }
      return p;
    }));
    
    setIsConsumeModalOpen(false);
    setConsumeData({ id: '', amount: 0 });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Buscar produto ou marca..."
            className="w-full pl-12 pr-4 py-4 bg-white border rounded-2xl outline-none shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { setIsModalOpen(true); setFormData({ id: '', nome: '', marca: '', categoria: 'Géis', unidade: 'un', custoMedio: 0, estoqueAtual: 0, estoqueMinimo: 5 }); }}
          className="px-8 py-4 bg-[#0A1129] text-white rounded-2xl font-bold flex items-center justify-center gap-2"
        >
          <Plus /> Novo Produto
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProdutos.map((p: any) => (
          <div key={p.id} className="bg-white p-6 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col">
             <div className="flex justify-between items-start mb-4">
                <div className={`p-4 rounded-2xl ${p.estoqueAtual <= p.estoqueMinimo ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-[#0A1129]'}`}>
                   <Package size={24} />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={() => { setFormData(p); setIsModalOpen(true); }} className="p-2 text-slate-300 hover:text-slate-600 transition-colors"><Edit3 size={18} /></button>
                   <button onClick={() => setProdutos(prev => prev.filter(prod => prod.id !== p.id))} className="p-2 text-red-100 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                </div>
             </div>
             
             <div className="flex-1">
                <h4 className="font-serif italic text-xl text-[#0A1129] truncate tracking-tight">{p.nome}</h4>
                <p className="text-[10px] text-slate-300 uppercase font-black tracking-widest mt-1">{p.marca} • {p.categoria}</p>
                
                <div className="mt-6 flex items-end justify-between">
                  <div>
                     <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest mb-1">Em Estoque</p>
                     <p className={`text-3xl font-serif italic ${p.estoqueAtual <= p.estoqueMinimo ? 'text-red-400' : 'text-[#0A1129]'}`}>
                       {p.estoqueAtual} <span className="text-xs font-sans not-italic font-normal text-slate-300">{p.unidade}</span>
                     </p>
                  </div>
                  {p.estoqueAtual <= p.estoqueMinimo && (
                     <div className="flex items-center gap-1 text-[9px] bg-red-50 text-red-400 px-3 py-1.5 rounded-full font-black uppercase tracking-tighter">
                        <AlertTriangle size={10} /> Repor
                     </div>
                  )}
                </div>

                {/* Batches visualization */}
                {p.lotes && p.lotes.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-50 space-y-2">
                    <p className="text-[9px] text-slate-300 font-black uppercase tracking-widest">Lotes Ativos (LIFO)</p>
                    <div className="max-h-24 overflow-y-auto pr-1 custom-scrollbar">
                      {[...p.lotes].reverse().map((lote: Lote) => (
                        <div key={lote.id} className="flex justify-between items-center text-[10px] py-1 border-b border-slate-50 last:border-0">
                          <span className="text-slate-400 font-medium">{new Date(lote.dataEntrada).toLocaleDateString()}</span>
                          <div className="flex gap-3">
                            <span className="font-bold text-slate-600">{lote.quantidade} {p.unidade}</span>
                            <span className="text-slate-300">{formatCurrency(lote.custoUnitario)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
             </div>

             <div className="mt-6 pt-4 border-t border-slate-50 flex gap-2">
                <button 
                  onClick={() => { setSelectedProdutoId(p.id); setIsBatchModalOpen(true); }}
                  className="flex-1 py-2.5 bg-slate-50 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={12} /> Repor
                </button>
                <button 
                  onClick={() => { setConsumeData({ id: p.id, amount: 0 }); setIsConsumeModalOpen(true); }}
                  className="px-4 py-2.5 bg-slate-50 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors flex items-center justify-center"
                  title="Consumir Estoque"
                >
                  <Minus size={12} />
                </button>
             </div>
          </div>
        ))}
      </div>

      {/* Modal Gerenciar Produto (Cadastro/Edição) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="p-8 text-white" style={{ backgroundColor: config.primaryColor }}>
              <h3 className="font-serif italic text-2xl">{formData.id ? 'Editar' : 'Novo'} Produto</h3>
              <p className="text-[10px] text-white/50 uppercase font-black tracking-widest mt-1">Configurações básicas</p>
            </div>
            <div className="p-6 sm:p-8 space-y-4">
               <input 
                 type="text" 
                 placeholder="Nome do Produto" 
                 value={formData.nome} 
                 onChange={(e) => setFormData({...formData, nome: e.target.value})}
                 className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all font-serif italic text-lg"
               />
               <div className="grid grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="Marca" 
                    value={formData.marca} 
                    onChange={(e) => setFormData({...formData, marca: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all"
                  />
                  <div className="relative">
                    <input 
                      list="categorias-list"
                      value={formData.categoria} 
                      onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                      placeholder="Categoria"
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all"
                    />
                    <datalist id="categorias-list">
                      {CATEGORIAS_PRODUTO.map(c => <option key={c} value={c} />)}
                    </datalist>
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Unidade</label>
                    <input type="text" placeholder="ex: un, ml, par" value={formData.unidade} onChange={(e) => setFormData({...formData, unidade: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Estoque Mínimo</label>
                    <input type="number" value={formData.estoqueMinimo} onChange={(e) => setFormData({...formData, estoqueMinimo: Number(e.target.value)})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all" />
                  </div>
               </div>
            </div>
            <div className="p-6 sm:p-8 border-t border-slate-50 flex flex-wrap sm:flex-nowrap gap-4">
               <button 
                 onClick={handleSave} 
                 className="flex-1 py-4 text-white rounded-2xl font-black shadow-lg hover:opacity-90 transition-opacity"
                 style={{ backgroundColor: config.primaryColor }}
               >
                 Salvar Produto
               </button>
               <button onClick={() => setIsModalOpen(false)} className="px-8 py-4 text-slate-300 font-bold">Fechar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Repor Estoque (Lote) */}
      {isBatchModalOpen && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="p-8 text-white" style={{ backgroundColor: config.primaryColor }}>
              <h3 className="font-serif italic text-2xl">Repor Estoque</h3>
              <p className="text-[10px] text-white/50 uppercase font-black tracking-widest mt-1">Adicionar novo lote</p>
            </div>
            <div className="p-8 space-y-6">
               <div>
                 <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Data da Compra</label>
                 <input 
                   type="date" 
                   value={batchData.data} 
                   onChange={(e) => setBatchData({...batchData, data: e.target.value})}
                   className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all font-serif italic"
                 />
               </div>
               <div>
                 <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Quantidade</label>
                 <input 
                   type="number" 
                   value={batchData.quantidade === 0 ? '' : batchData.quantidade} 
                   onChange={(e) => setBatchData({...batchData, quantidade: Number(e.target.value)})}
                   className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all text-xl font-serif italic"
                   placeholder="0"
                 />
               </div>
               <div>
                 <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Custo Unitário (R$)</label>
                 <input 
                   type="number" 
                   value={batchData.custo === 0 ? '' : batchData.custo} 
                   onChange={(e) => setBatchData({...batchData, custo: Number(e.target.value)})}
                   className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-200 transition-all text-xl font-serif italic"
                   placeholder="0.00"
                 />
               </div>
            </div>
            <div className="p-6 sm:p-8 border-t border-slate-50 flex flex-wrap sm:flex-nowrap gap-4">
               <button 
                 onClick={handleAddBatch} 
                 className="flex-1 py-4 text-white rounded-2xl font-black shadow-lg hover:opacity-90 transition-opacity"
                 style={{ backgroundColor: config.primaryColor }}
               >
                 Confirmar Entrada
               </button>
               <button onClick={() => setIsBatchModalOpen(false)} className="px-6 py-4 text-slate-300 font-bold">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Consumir Estoque */}
      {isConsumeModalOpen && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="p-8 text-white bg-rose-400">
              <h3 className="font-serif italic text-2xl">Consumir Estoque</h3>
              <p className="text-[10px] text-white/50 uppercase font-black tracking-widest mt-1">Baixa manual de material</p>
            </div>
            <div className="p-8 space-y-6">
               <div>
                 <label className="text-[10px] text-slate-300 font-black uppercase tracking-widest ml-1">Quantidade a retirar</label>
                 <input 
                   type="number" 
                   value={consumeData.amount === 0 ? '' : consumeData.amount} 
                   onChange={(e) => setConsumeData({...consumeData, amount: Number(e.target.value)})}
                   className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-rose-100 transition-all text-xl font-serif italic"
                   placeholder="0"
                 />
               </div>
            </div>
            <div className="p-6 sm:p-8 border-t border-slate-50 flex flex-wrap sm:flex-nowrap gap-4">
               <button 
                 onClick={handleConsume} 
                 className="flex-1 py-4 bg-rose-400 text-white rounded-2xl font-black shadow-lg hover:opacity-90 transition-opacity"
               >
                 Confirmar Saída
               </button>
               <button onClick={() => setIsConsumeModalOpen(false)} className="px-6 py-4 text-slate-300 font-bold">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Estoque;
