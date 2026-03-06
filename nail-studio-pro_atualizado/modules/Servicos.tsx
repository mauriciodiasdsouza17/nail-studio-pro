
import React, { useContext, useState } from 'react';
import { Plus, Briefcase, Clock, DollarSign, Edit3, Trash2, History, Search } from 'lucide-react';
import { AppContext } from '../App';
import { Servico } from '../types';
import { formatCurrency } from '../utils/formatters';

const Servicos: React.FC = () => {
  const { servicos, setServicos, config } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Servico>>({
    id: '',
    nome: '',
    descricao: '',
    duracaoPadrao: 120,
    precoVigente: 0
  });

  const filteredServicos = (servicos || []).filter((s: any) => 
    s.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (s.descricao && s.descricao.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSave = () => {
    if (!formData.nome || formData.precoVigente === undefined) {
      alert("Preencha o nome e o preço.");
      return;
    }

    const today = new Date().toISOString();
    const newServico = {
      ...formData,
      id: formData.id || crypto.randomUUID(),
      historicoPrecos: formData.id 
        ? (formData.historicoPrecos || []) 
        : [{ dataInicio: today, preco: formData.precoVigente }]
    } as Servico;

    // Detect price change to update history
    if (formData.id) {
      const original = servicos.find((s: any) => s.id === formData.id);
      if (original && original.precoVigente !== formData.precoVigente) {
        const lastEntry = newServico.historicoPrecos[newServico.historicoPrecos.length - 1];
        lastEntry.dataFim = today;
        newServico.historicoPrecos.push({ dataInicio: today, preco: formData.precoVigente! });
      }
    }

    if (formData.id) {
      setServicos(prev => prev.map(s => s.id === formData.id ? newServico : s));
    } else {
      setServicos(prev => [...prev, newServico]);
    }

    setIsModalOpen(false);
    setFormData({ id: '', nome: '', descricao: '', duracaoPadrao: 120, precoVigente: 0 });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por serviço ou descrição..."
            className="w-full pl-12 pr-4 py-4 bg-white border rounded-2xl outline-none focus:ring-2 focus:ring-[#DDBA78] shadow-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { setIsModalOpen(true); setFormData({ id: '', nome: '', descricao: '', duracaoPadrao: 120, precoVigente: 0 }); }}
          className="px-8 py-4 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 shadow-lg transition-all"
          style={{ backgroundColor: config.primaryColor }}
        >
          <Plus size={20} /> Novo Serviço
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServicos.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white border rounded-3xl border-dashed">
             <Briefcase className="mx-auto mb-2 opacity-10" size={48} />
             <p className="text-gray-400">Nenhum serviço encontrado.</p>
          </div>
        ) : (
          filteredServicos.map((s: any) => (
            <div key={s.id} className="bg-white p-6 rounded-3xl border shadow-sm hover:shadow-md transition-all group flex flex-col">
               <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-slate-50 rounded-2xl" style={{ color: config.primaryColor }}><Briefcase size={24} /></div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setFormData(s); setIsModalOpen(true); }} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400"><Edit3 size={18} /></button>
                    <button onClick={() => setServicos(prev => prev.filter(serv => serv.id !== s.id))} className="p-2 hover:bg-red-50 rounded-lg text-red-400"><Trash2 size={18} /></button>
                  </div>
               </div>
               <div className="flex-1 space-y-4">
                  <div>
                    <h4 className="text-xl font-bold tracking-tight" style={{ color: config.primaryColor }}>{s.nome}</h4>
                    <p className="text-sm text-gray-500 line-clamp-2 mt-1">{s.descricao || 'Sem descrição.'}</p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                      <Clock size={16} /> <span>{s.duracaoPadrao} min</span>
                    </div>
                    <p className="text-2xl font-black" style={{ color: config.secondaryColor }}>{formatCurrency(s.precoVigente)}</p>
                  </div>
               </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-8 text-white" style={{ backgroundColor: config.primaryColor }}>
              <h3 className="text-2xl font-black">{formData.id ? 'Editar' : 'Cadastrar'} Serviço</h3>
            </div>
            <div className="p-6 sm:p-8 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Nome do Serviço</label>
                <input 
                  type="text" 
                  value={formData.nome} 
                  onChange={(e) => setFormData({...formData, nome: e.target.value})}
                  className="w-full p-4 bg-gray-50 border rounded-2xl outline-none focus:ring-2 focus:ring-[#DDBA78]"
                  placeholder="Ex: Alongamento em Gel"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Duração (min)</label>
                    <input 
                      type="number" 
                      value={formData.duracaoPadrao} 
                      onChange={(e) => setFormData({...formData, duracaoPadrao: Number(e.target.value)})}
                      className="w-full p-4 bg-gray-50 border rounded-2xl outline-none"
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Preço (R$)</label>
                    <input 
                      type="number" 
                      value={formData.precoVigente} 
                      onChange={(e) => setFormData({...formData, precoVigente: Number(e.target.value)})}
                      className="w-full p-4 bg-gray-50 border rounded-2xl outline-none"
                    />
                 </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Descrição</label>
                <textarea 
                  value={formData.descricao} 
                  onChange={(e) => setFormData({...formData, descricao: e.target.value})}
                  className="w-full p-4 bg-gray-50 border rounded-2xl outline-none h-24"
                  placeholder="Explique o que o serviço inclui..."
                />
              </div>
            </div>
            <div className="p-6 sm:p-8 bg-gray-50 border-t flex flex-wrap sm:flex-nowrap gap-3">
               <button onClick={handleSave} className="flex-1 py-4 text-white rounded-2xl font-black shadow-lg" style={{ backgroundColor: config.primaryColor }}>Salvar Alterações</button>
               <button onClick={() => setIsModalOpen(false)} className="px-6 py-4 border border-gray-200 text-gray-400 rounded-2xl font-bold">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Servicos;
