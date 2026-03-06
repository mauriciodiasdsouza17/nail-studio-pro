
import React, { useContext } from 'react';
// Added missing 'X' icon to imports
import { Palette, Camera, Save, Layout, Sliders, Type, CheckCircle, X } from 'lucide-react';
import { AppContext } from '../App';

const Personalizacao: React.FC = () => {
  const { config, setConfig } = useContext(AppContext);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig({ ...config, logoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    alert("Identidade Visual atualizada! O Studio já está com a nova cara.");
  };

  const ColorPicker = ({ label, value, field, description }: { label: string, value: string, field: string, description: string }) => (
    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 p-6 sm:p-8 bg-white border border-slate-100 rounded-[32px] hover:shadow-lg transition-all group">
      <div className="relative shrink-0">
        <input 
          type="color" 
          value={value} 
          onChange={(e) => setConfig({ ...config, [field]: e.target.value })}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-[28px] border-none cursor-pointer p-0 overflow-hidden shadow-2xl group-hover:scale-105 transition-transform" 
        />
        <div className="absolute inset-0 rounded-[28px] pointer-events-none border-4 border-slate-50/50"></div>
      </div>
      <div className="flex-1 text-center sm:text-left">
        <p className="font-black text-primary text-lg" style={{ color: config.primaryColor }}>{label}</p>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 mb-2">{description}</p>
        <code className="px-3 py-1 bg-slate-50 text-slate-400 rounded-lg text-[10px] font-black tracking-widest">{value.toUpperCase()}</code>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 sm:space-y-12 animate-in slide-in-from-bottom-6 duration-700 pb-20">
       <header className="text-center space-y-4">
          <h3 className="text-3xl sm:text-5xl font-black text-primary tracking-tighter" style={{ color: config.primaryColor }}>Branding Boutique</h3>
          <p className="text-slate-400 text-base sm:text-lg font-medium max-w-2xl mx-auto italic">Defina as cores e a marca que transformarão o seu atendimento em uma experiência única.</p>
       </header>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
          {/* Logo Section */}
          <section className="bg-white p-6 sm:p-12 rounded-[48px] shadow-xl border border-slate-100 flex flex-col items-center gap-10">
             <div className="flex items-center gap-4 w-full">
                <div className="p-3 bg-primary/5 rounded-2xl text-primary" style={{ color: config.primaryColor }}><Layout size={24} /></div>
                <h4 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400">Marca & Logomarca</h4>
             </div>

             <div className="relative group">
                <div className="w-48 h-48 sm:w-56 sm:h-56 bg-slate-50 rounded-[40px] border-4 border-dashed border-slate-100 flex items-center justify-center overflow-hidden transition-all hover:border-secondary">
                   {config.logoUrl ? (
                      <img src={config.logoUrl} className="w-full h-full object-contain p-6" alt="Preview Logo" />
                   ) : (
                      <div className="text-center opacity-30">
                         <Camera className="mx-auto mb-3" size={40} />
                         <p className="text-[10px] font-black uppercase tracking-widest">Sem Logomarca</p>
                      </div>
                   )}
                   <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer backdrop-blur-sm">
                      <span className="text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                         <Camera size={20} /> Atualizar Logo
                      </span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                   </label>
                </div>
                {config.logoUrl && (
                  <button onClick={() => setConfig({...config, logoUrl: undefined})} className="absolute -top-2 -right-2 sm:-top-4 sm:-right-4 w-8 h-8 sm:w-10 sm:h-10 bg-red-500 text-white rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-all"><X size={16} /></button>
                )}
             </div>

             <div className="w-full space-y-6">
                <div className="flex justify-between items-center">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Escala da Logomarca</label>
                   <span className="font-black text-primary" style={{ color: config.primaryColor }}>{config.logoWidth}px</span>
                </div>
                <input 
                   type="range" min="80" max="220" value={config.logoWidth}
                   onChange={(e) => setConfig({...config, logoWidth: Number(e.target.value)})}
                   className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary"
                   style={{ accentColor: config.primaryColor }}
                />
             </div>
          </section>

          {/* Institutional Info */}
          <section className="bg-white p-6 sm:p-12 rounded-[48px] shadow-xl border border-slate-100 space-y-10">
             <div className="flex items-center gap-4 w-full">
                <div className="p-3 bg-primary/5 rounded-2xl text-primary" style={{ color: config.primaryColor }}><Type size={24} /></div>
                <h4 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400">Dados do Studio</h4>
             </div>

             <div className="space-y-6 sm:space-y-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nome Fantasia</label>
                   <input type="text" value={config.nome} onChange={(e) => setConfig({...config, nome: e.target.value})} className="w-full p-4 sm:p-6 bg-slate-50 border-2 border-transparent rounded-[28px] outline-none focus:border-secondary transition-all font-black text-base sm:text-lg" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">WhatsApp de Agendamentos</label>
                   <input type="text" value={config.telefone} onChange={(e) => setConfig({...config, telefone: e.target.value})} className="w-full p-4 sm:p-6 bg-slate-50 border-2 border-transparent rounded-[28px] outline-none focus:border-secondary transition-all font-black text-base sm:text-lg" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Instagram (@)</label>
                   <input type="text" value={config.redesSociais} onChange={(e) => setConfig({...config, redesSociais: e.target.value})} className="w-full p-4 sm:p-6 bg-slate-50 border-2 border-transparent rounded-[28px] outline-none focus:border-secondary transition-all font-black text-base sm:text-lg" />
                </div>
             </div>
          </section>
       </div>

       {/* Palette Section */}
       <section className="space-y-8">
          <div className="flex items-center gap-4 w-full px-6">
             <div className="p-3 bg-primary/5 rounded-2xl text-primary" style={{ color: config.primaryColor }}><Palette size={24} /></div>
             <h4 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400">Paleta Cromática Completa</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
             <ColorPicker label="Primária" value={config.primaryColor} field="primaryColor" description="Sidebar e Títulos" />
             <ColorPicker label="Secundária" value={config.secondaryColor} field="secondaryColor" description="Destaques e KPIs" />
             <ColorPicker label="Fundo" value={config.backgroundColor} field="backgroundColor" description="Fundo das Telas" />
             <ColorPicker label="Sucesso" value={config.successColor} field="successColor" description="Confirmações" />
             <ColorPicker label="Alerta/Erro" value={config.errorColor} field="errorColor" description="Cancelamentos" />
             <ColorPicker label="Texto" value={config.textColor} field="textColor" description="Legibilidade Geral" />
          </div>
       </section>

       <button 
          onClick={handleSave}
          className="w-full py-6 sm:py-8 text-white font-black text-xl sm:text-2xl rounded-[40px] shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-4"
          style={{ backgroundColor: config.primaryColor }}
       >
          <CheckCircle size={28} className="sm:w-8 sm:h-8" /> Salvar Identidade Visual
       </button>
    </div>
  );
};

export default Personalizacao;
