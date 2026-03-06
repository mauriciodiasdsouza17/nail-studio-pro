
import React, { useContext, useState } from 'react';
import { Database, Download, Upload, Trash2, AlertCircle } from 'lucide-react';
import localforage from 'localforage';
import { AppContext } from '../App';

const Backup: React.FC = () => {
  const context = useContext(AppContext);
  const [resetConfirm, setResetConfirm] = useState('');

  const exportBackup = async () => {
    const data: any = {};
    const keys = ['clientes', 'servicos', 'agendamentos', 'produtos', 'fotos', 'config'];
    for (const key of keys) {
      data[key] = await localforage.getItem(key);
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-nail-studio-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          if (confirm("Isso irá substituir todos os dados atuais. Deseja continuar?")) {
            for (const [key, value] of Object.entries(data)) {
              await localforage.setItem(key, value);
            }
            window.location.reload();
          }
        } catch (err) {
          alert("Erro ao importar backup. Verifique se o arquivo é um JSON válido.");
        }
      };
      reader.readAsText(file);
    }
  };

  const hardReset = async () => {
    if (resetConfirm === 'RESETAR') {
      await localforage.clear();
      window.location.reload();
    } else {
      alert("Para resetar, digite a palavra RESETAR corretamente.");
    }
  };

  return (
    <div className="max-w-2xl space-y-8 animate-in zoom-in-95 duration-500">
       <section className="bg-white p-10 rounded-[40px] border shadow-sm space-y-8">
          <div className="flex items-center gap-4 text-[#0A1129]">
             <div className="p-4 bg-slate-100 rounded-[20px]"><Database size={32} /></div>
             <div>
                <h3 className="text-2xl font-black">Segurança de Dados</h3>
                <p className="text-gray-400">Seus dados são salvos localmente neste dispositivo.</p>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <button 
                onClick={exportBackup}
                className="p-6 bg-[#0A1129] text-white rounded-3xl flex flex-col items-center gap-4 hover:scale-105 transition-all shadow-lg"
             >
                <Download size={32} className="text-[#DDBA78]" />
                <div className="text-center">
                   <p className="font-bold">Exportar Backup</p>
                   <p className="text-[10px] text-white/50 uppercase">Baixar arquivo .JSON</p>
                </div>
             </button>
             
             <label className="p-6 bg-white border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center gap-4 hover:bg-gray-50 transition-all cursor-pointer group">
                <Upload size={32} className="text-gray-400 group-hover:text-[#0A1129] transition-colors" />
                <div className="text-center">
                   <p className="font-bold text-gray-700">Importar Backup</p>
                   <p className="text-[10px] text-gray-400 uppercase">Selecionar arquivo .JSON</p>
                </div>
                <input type="file" className="hidden" accept=".json" onChange={importBackup} />
             </label>
          </div>

          <div className="p-6 bg-red-50 rounded-3xl border border-red-100 space-y-4">
             <div className="flex items-center gap-3 text-red-600">
                <AlertCircle />
                <h4 className="font-black text-lg">Zona Crítica</h4>
             </div>
             <p className="text-sm text-red-800">Apagar todos os dados permanentemente (clientes, agenda, fotos, etc). Esta ação não pode ser desfeita.</p>
             <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Digite RESETAR para confirmar" 
                  value={resetConfirm}
                  onChange={(e) => setResetConfirm(e.target.value)}
                  className="flex-1 p-4 border-2 border-red-200 rounded-2xl outline-none focus:border-red-500 font-bold"
                />
                <button 
                  onClick={hardReset}
                  className="px-6 py-4 bg-red-600 text-white rounded-2xl font-black hover:bg-red-700 shadow-xl transition-all"
                >
                  <Trash2 />
                </button>
             </div>
          </div>
       </section>
    </div>
  );
};

export default Backup;
