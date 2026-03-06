
import React, { useContext, useState, useMemo } from 'react';
import { 
  Users, Plus, Search, MoreVertical, Phone, 
  Instagram, Calendar, Clock, Trash2, Edit2, 
  Camera, ChevronRight, FileJson, X, 
  AlertCircle, ShieldCheck
} from 'lucide-react';
import { AppContext } from '../App';
import { Cliente, FotoCliente } from '../types';
import { formatCurrency, formatDate, cleanPhone } from '../utils/formatters';

const Clientes: React.FC = () => {
  const { 
    clientes, setClientes, 
    agendamentos, 
    fotos, setFotos,
    privacyMode 
  } = useContext(AppContext);

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<Partial<Cliente>>({
    id: '',
    nome: '',
    apelido: '',
    nascimento: '',
    telefone: '',
    instagram: '',
    preferencias: { cores: '', tipos: '', produtos: '' },
    observacoes: '',
    consentimentoLgpd: false
  });

  const filteredClientes = useMemo(() => {
    return clientes.filter((c: any) => 
      c.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.telefone.includes(searchTerm)
    ).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [clientes, searchTerm]);

  const handleSave = () => {
    if (!formData.nome || !formData.telefone) {
      alert("Nome e Telefone são obrigatórios.");
      return;
    }
    if (!formData.consentimentoLgpd) {
      alert("É necessário o consentimento da LGPD para salvar os dados.");
      return;
    }

    const newCliente = {
      ...formData,
      id: formData.id || crypto.randomUUID(),
      dataCadastro: formData.dataCadastro || new Date().toISOString(),
    } as Cliente;

    if (formData.id) {
      setClientes(prev => prev.map(c => c.id === formData.id ? newCliente : c));
    } else {
      setClientes(prev => [...prev, newCliente]);
    }

    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      id: '',
      nome: '',
      apelido: '',
      nascimento: '',
      telefone: '',
      instagram: '',
      preferencias: { cores: '', tipos: '', produtos: '' },
      observacoes: '',
      consentimentoLgpd: false
    });
  };

  const deleteCliente = (id: string) => {
    if (confirm("Deseja realmente excluir este perfil? Todos os dados serão perdidos.")) {
      setClientes(prev => prev.filter(c => c.id !== id));
      // Optionally clean up agendamentos and photos too
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, clienteId: string, tipo: 'Antes' | 'Depois') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newFoto: FotoCliente = {
          id: crypto.randomUUID(),
          clienteId,
          tipo,
          url: reader.result as string,
          data: new Date().toISOString()
        };
        setFotos(prev => [...prev, newFoto]);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por nome ou telefone..."
            className="w-full pl-12 pr-4 py-4 bg-white border rounded-2xl outline-none focus:ring-2 focus:ring-[#DDBA78] shadow-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="px-8 py-4 bg-[#0A1129] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#1a2b4d] shadow-lg transition-all"
        >
          <Plus size={20} />
          Cadastrar Cliente
        </button>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClientes.map((c: any) => {
          const clientAppointments = agendamentos.filter((a: any) => a.clienteId === c.id && a.status === 'Concluído');
          const lastVisit = clientAppointments.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())[0];
          const clientPhotos = fotos.filter((f: any) => f.clienteId === c.id);

          return (
            <div key={c.id} className="bg-white rounded-3xl border shadow-sm p-6 hover:shadow-md transition-all group flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl font-black text-[#0A1129]">
                  {c.nome.charAt(0)}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setFormData(c); setIsModalOpen(true); }} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => deleteCliente(c.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-4">
                <div>
                  <h4 className={`text-xl font-bold text-[#0A1129] mb-1 ${privacyMode ? 'mask-data' : ''}`}>{c.nome}</h4>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <Phone size={12} /> <span className={privacyMode ? 'mask-data' : ''}>{c.telefone}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-50">
                  <div className="text-center p-2 bg-gray-50 rounded-xl">
                    <p className="text-[10px] text-gray-400 uppercase font-bold">Visitas</p>
                    <p className="font-black text-lg text-[#DDBA78]">{clientAppointments.length}</p>
                  </div>
                  <div className="text-center p-2 bg-gray-50 rounded-xl">
                    <p className="text-[10px] text-gray-400 uppercase font-bold">Última Vez</p>
                    <p className="font-bold text-xs truncate">
                      {lastVisit ? formatDate(lastVisit.data) : 'Nenhuma'}
                    </p>
                  </div>
                </div>

                {/* Photos mini-timeline */}
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-bold mb-2">Mídia Recente</p>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {clientPhotos.length === 0 ? (
                      <p className="text-xs text-gray-300 italic">Sem fotos registradas</p>
                    ) : (
                      clientPhotos.slice(0, 4).map((f: any) => (
                        <img key={f.id} src={f.url} className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                      ))
                    )}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setSelectedClient(c)}
                className="mt-6 w-full py-3 border border-gray-200 text-[#0A1129] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
              >
                Perfil Completo <ChevronRight size={18} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Client Detail View (Overlay) */}
      {selectedClient && (
        <div className="fixed inset-0 z-[110] bg-white overflow-y-auto animate-in fade-in duration-300">
          <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b p-6 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button onClick={() => setSelectedClient(null)} className="p-2 hover:bg-gray-100 rounded-full">
                <ChevronRight className="rotate-180" />
              </button>
              <h3 className="text-2xl font-bold text-[#0A1129]">Prontuário da Cliente</h3>
            </div>
            <div className="flex gap-2">
               <button className="px-4 py-2 bg-gray-100 rounded-xl font-bold text-sm flex items-center gap-2">
                 <FileJson size={16} /> Exportar Dados
               </button>
               <button onClick={() => setSelectedClient(null)} className="p-2 hover:bg-gray-100 rounded-full">
                 <X size={24} />
               </button>
            </div>
          </header>

          <main className="max-w-6xl mx-auto p-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Profile Card */}
              <div className="space-y-6">
                 <div className="bg-[#0A1129] text-white p-8 rounded-[40px] shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#DDBA78]/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                    <div className="w-20 h-20 bg-[#DDBA78] rounded-[24px] flex items-center justify-center text-4xl font-black text-[#0A1129] mb-6">
                      {selectedClient.nome.charAt(0)}
                    </div>
                    <h2 className={`text-3xl font-bold mb-2 ${privacyMode ? 'mask-data' : ''}`}>{selectedClient.nome}</h2>
                    <p className={`text-white/60 font-medium mb-6 ${privacyMode ? 'mask-data' : ''}`}>{selectedClient.telefone}</p>
                    
                    <div className="space-y-3">
                       <div className="flex items-center gap-2 text-sm">
                         <Calendar size={16} className="text-[#DDBA78]" /> 
                         <span>Nasceu em: <b className={privacyMode ? 'mask-data' : ''}>{formatDate(selectedClient.nascimento || '')}</b></span>
                       </div>
                       <div className="flex items-center gap-2 text-sm">
                         <Instagram size={16} className="text-[#DDBA78]" /> 
                         <span>Insta: <b className={privacyMode ? 'mask-data' : ''}>{selectedClient.instagram || 'Não informado'}</b></span>
                       </div>
                    </div>
                 </div>

                 <div className="bg-white p-6 rounded-3xl border space-y-4">
                    <h4 className="font-bold text-[#0A1129] flex items-center gap-2">
                      <ShieldCheck size={18} className="text-green-500" /> Preferências
                    </h4>
                    <div className="text-sm space-y-2">
                       <p><span className="text-gray-400">Cores Favoritas:</span> <br/> <b>{selectedClient.preferencias.cores || 'Nenhuma'}</b></p>
                       <p><span className="text-gray-400">Produtos/Tipos:</span> <br/> <b>{selectedClient.preferencias.tipos || 'Não informado'}</b></p>
                    </div>
                 </div>

                 <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
                    <h4 className="font-bold text-amber-900 mb-2">Observações & Alergias</h4>
                    <p className="text-sm text-amber-800 leading-relaxed italic">
                      {selectedClient.observacoes || 'Nenhuma observação técnica registrada.'}
                    </p>
                 </div>
              </div>

              {/* History & Media */}
              <div className="lg:col-span-2 space-y-12">
                 {/* Photos Section */}
                 <section>
                    <div className="flex items-center justify-between mb-6">
                       <h4 className="text-xl font-bold text-[#0A1129]">Galeria de Transformações</h4>
                       <div className="flex gap-2">
                          <label className="px-4 py-2 bg-white border border-gray-200 rounded-xl font-bold text-sm cursor-pointer flex items-center gap-2 hover:bg-gray-50">
                            <Plus size={16} /> Antes
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handlePhotoUpload(e, selectedClient.id, 'Antes')} />
                          </label>
                          <label className="px-4 py-2 bg-[#DDBA78] text-[#0A1129] rounded-xl font-bold text-sm cursor-pointer flex items-center gap-2 hover:scale-105 transition-all">
                            <Plus size={16} /> Depois
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handlePhotoUpload(e, selectedClient.id, 'Depois')} />
                          </label>
                       </div>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                       {fotos.filter((f: any) => f.clienteId === selectedClient.id).length === 0 ? (
                         <div className="col-span-full py-12 text-center bg-gray-50 rounded-3xl border-2 border-dashed">
                           <Camera className="mx-auto mb-2 text-gray-300" size={40} />
                           <p className="text-gray-400">Nenhuma foto salva.</p>
                         </div>
                       ) : (
                         fotos.filter((f: any) => f.clienteId === selectedClient.id).map((f: any) => (
                            <div key={f.id} className="relative aspect-square rounded-2xl overflow-hidden shadow-sm group">
                               <img src={f.url} className="w-full h-full object-cover" />
                               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                                  <span className="text-[10px] text-white bg-black/50 w-fit px-2 py-0.5 rounded-full uppercase tracking-tighter mb-1">
                                    {f.tipo} - {formatDate(f.data)}
                                  </span>
                                  <button onClick={() => setFotos(prev => prev.filter(photo => photo.id !== f.id))} className="w-full py-1 bg-red-500 text-white rounded font-bold text-[10px] uppercase">
                                    Excluir
                                  </button>
                               </div>
                            </div>
                         ))
                       )}
                    </div>
                 </section>

                 {/* History Table */}
                 <section>
                    <h4 className="text-xl font-bold text-[#0A1129] mb-6">Histórico de Atendimentos</h4>
                    <div className="bg-white rounded-3xl border overflow-hidden shadow-sm">
                       <table className="w-full text-left">
                          <thead className="bg-gray-50 text-xs uppercase text-gray-400 font-bold">
                             <tr>
                               <th className="px-6 py-4">Data</th>
                               <th className="px-6 py-4">Serviços</th>
                               <th className="px-6 py-4">Valor</th>
                               <th className="px-6 py-4 text-center">Status</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y text-sm">
                             {agendamentos.filter((a: any) => a.clienteId === selectedClient.id).length === 0 ? (
                               <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-400">Nenhum atendimento realizado ainda.</td></tr>
                             ) : (
                               agendamentos.filter((a: any) => a.clienteId === selectedClient.id).sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()).map((a: any) => (
                                 <tr key={a.id} className="hover:bg-gray-50">
                                   <td className="px-6 py-4 font-bold">{formatDate(a.data)} <br/><span className="font-normal text-gray-400">{a.horaInicio}</span></td>
                                   <td className="px-6 py-4">{a.servicosIds.length} serviços realizados</td>
                                   <td className={`px-6 py-4 font-bold ${privacyMode ? 'mask-data' : ''}`}>{formatCurrency(a.valorFinal || 0)}</td>
                                   <td className="px-6 py-4 text-center">
                                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-widest ${a.status === 'Concluído' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                        {a.status}
                                      </span>
                                   </td>
                                 </tr>
                               ))
                             )}
                          </tbody>
                       </table>
                    </div>
                 </section>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* Cadastro/Edição Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="bg-[#0A1129] text-white p-8">
               <h3 className="text-2xl font-black mb-1">{formData.id ? 'Editar Perfil' : 'Nova Diva'}</h3>
               <p className="text-white/50 text-sm">Preencha os dados com atenção. Respeitamos a LGPD.</p>
            </div>
            
            <div className="p-6 sm:p-8 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Nome Completo *</label>
                    <input 
                      type="text" 
                      value={formData.nome} 
                      onChange={(e) => setFormData({...formData, nome: e.target.value})}
                      className="w-full p-4 bg-gray-50 border-2 border-transparent rounded-2xl outline-none focus:border-[#DDBA78] focus:bg-white transition-all font-semibold"
                      placeholder="Ex: Maria Oliveira"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Telefone/WhatsApp *</label>
                    <input 
                      type="text" 
                      value={formData.telefone} 
                      onChange={(e) => setFormData({...formData, telefone: e.target.value})}
                      className="w-full p-4 bg-gray-50 border-2 border-transparent rounded-2xl outline-none focus:border-[#DDBA78] focus:bg-white transition-all font-semibold"
                      placeholder="(11) 99999-9999"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                   <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Data de Nascimento</label>
                    <input 
                      type="date" 
                      value={formData.nascimento} 
                      onChange={(e) => setFormData({...formData, nascimento: e.target.value})}
                      className="w-full p-4 bg-gray-50 border-2 border-transparent rounded-2xl outline-none focus:border-[#DDBA78] focus:bg-white transition-all font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Instagram (@)</label>
                    <input 
                      type="text" 
                      value={formData.instagram} 
                      onChange={(e) => setFormData({...formData, instagram: e.target.value})}
                      className="w-full p-4 bg-gray-50 border-2 border-transparent rounded-2xl outline-none focus:border-[#DDBA78] focus:bg-white transition-all font-semibold"
                      placeholder="@diva_nails"
                    />
                  </div>
                </div>
              </div>

              <div className="h-px bg-gray-100 my-4"></div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Preferências (Cores, tipos de gel, lixas...)</label>
                <textarea 
                  value={formData.preferencias?.cores} 
                  onChange={(e) => setFormData({...formData, preferencias: { ...formData.preferencias, cores: e.target.value }})}
                  className="w-full p-4 bg-gray-50 border-2 border-transparent rounded-2xl outline-none focus:border-[#DDBA78] focus:bg-white transition-all font-medium h-24"
                  placeholder="Gosta de cores nude, formato amendoado, gel hard..."
                />
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Observações Técnicas / Alergias</label>
                <textarea 
                  value={formData.observacoes} 
                  onChange={(e) => setFormData({...formData, observacoes: e.target.value})}
                  className="w-full p-4 bg-amber-50/50 border-2 border-amber-100 rounded-2xl outline-none focus:border-amber-400 transition-all font-medium h-24"
                  placeholder="Alérgica a componentes X, cutícula fina..."
                />
              </div>

              <div className="p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl flex items-start gap-3">
                 <input 
                    type="checkbox" 
                    id="lgpd"
                    checked={formData.consentimentoLgpd}
                    onChange={(e) => setFormData({...formData, consentimentoLgpd: e.target.checked})}
                    className="w-6 h-6 mt-1 rounded-lg accent-[#0A1129]"
                 />
                 <label htmlFor="lgpd" className="text-xs text-gray-600 leading-relaxed font-medium">
                   Confirmo que a cliente autorizou a coleta de seus dados pessoais e de saúde para fins de atendimento profissional no studio, conforme as diretrizes da LGPD.
                 </label>
              </div>
            </div>

            <div className="p-6 sm:p-8 border-t flex flex-wrap sm:flex-nowrap gap-4">
               <button 
                 onClick={handleSave}
                 className="flex-1 py-4 bg-[#0A1129] text-white rounded-2xl font-black text-lg hover:bg-[#1a2b4d] shadow-xl transition-all"
               >
                 Confirmar Cadastro
               </button>
               <button 
                 onClick={() => setIsModalOpen(false)}
                 className="px-8 py-4 border-2 border-gray-100 text-gray-400 rounded-2xl font-bold hover:bg-gray-50 transition-all"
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

export default Clientes;
