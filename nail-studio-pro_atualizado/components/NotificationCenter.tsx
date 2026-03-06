
import React, { useContext, useMemo, useState, useEffect } from 'react';
import { 
  Bell, 
  Package, 
  Calendar, 
  Cake, 
  AlertTriangle, 
  CheckCircle2,
  X,
  Info
} from 'lucide-react';
import { AppContext } from '../App';
import { isSameDay, isToday, parseISO } from 'date-fns';

interface Notification {
  id: string;
  type: 'stock' | 'appointment' | 'birthday' | 'system';
  title: string;
  message: string;
  date: Date;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
}

const NotificationCenter: React.FC = () => {
  const { produtos, agendamentos, clientes, config } = useContext(AppContext);
  const [isOpen, setIsOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);

  const notifications = useMemo(() => {
    const list: Notification[] = [];

    // 1. Low Stock Alerts
    produtos.forEach(p => {
      if (p.estoqueAtual <= p.estoqueMinimo) {
        list.push({
          id: `stock-${p.id}`,
          type: 'stock',
          title: 'Estoque Baixo',
          message: `O produto "${p.nome}" está com apenas ${p.estoqueAtual} ${p.unidade} no estoque.`,
          date: new Date(),
          read: readIds.includes(`stock-${p.id}`),
          priority: p.estoqueAtual === 0 ? 'high' : 'medium'
        });
      }
    });

    // 2. Today's Appointments
    const today = new Date();
    agendamentos.forEach(a => {
      if (isToday(new Date(a.data)) && a.status === 'Pendente') {
        const cliente = clientes.find(c => c.id === a.clienteId);
        list.push({
          id: `appt-${a.id}`,
          type: 'appointment',
          title: 'Atendimento Hoje',
          message: `Você tem uma Diva (${cliente?.nome || 'Diva'}) marcada para às ${a.horaInicio}.`,
          date: new Date(a.data),
          read: readIds.includes(`appt-${a.id}`),
          priority: 'medium'
        });
      }
    });

    // 3. Birthdays
    clientes.forEach(c => {
      if (c.nascimento) {
        const bday = new Date(c.nascimento);
        if (bday.getMonth() === today.getMonth() && bday.getDate() === today.getDate()) {
          list.push({
            id: `bday-${c.id}`,
            type: 'birthday',
            title: 'Aniversário da Diva',
            message: `Hoje é aniversário da ${c.nome}! Que tal enviar uma mensagem de parabéns?`,
            date: new Date(),
            read: readIds.includes(`bday-${c.id}`),
            priority: 'low'
          });
        }
      }
    });

    return list.sort((a, b) => {
      if (a.read !== b.read) return a.read ? 1 : -1;
      return b.date.getTime() - a.date.getTime();
    });
  }, [produtos, agendamentos, clientes, readIds]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: string) => {
    if (!readIds.includes(id)) {
      setReadIds(prev => [...prev, id]);
    }
  };

  const markAllAsRead = () => {
    setReadIds(notifications.map(n => n.id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'stock': return <Package className="text-amber-500" size={18} />;
      case 'appointment': return <Calendar className="text-primary" size={18} style={{ color: config.primaryColor }} />;
      case 'birthday': return <Cake className="text-rose-500" size={18} />;
      default: return <Info className="text-slate-400" size={18} />;
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-3 sm:p-4 bg-slate-100 rounded-2xl text-slate-400 hover:shadow-lg transition-all relative group"
      >
        <Bell size={18} className="sm:w-[22px] sm:h-[22px] group-hover:rotate-12 transition-transform" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 text-white text-[8px] sm:text-[10px] font-black flex items-center justify-center rounded-full border-2 border-white animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-[60]" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-4 w-[320px] sm:w-[400px] bg-white rounded-[32px] shadow-2xl border border-slate-100 z-[70] overflow-hidden animate-in slide-in-from-top-4 duration-300">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div>
                <h4 className="font-black text-slate-900 tracking-tight">Notificações</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Alertas do Studio</p>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-[9px] font-black uppercase tracking-widest text-primary hover:underline"
                    style={{ color: config.primaryColor }}
                  >
                    Ler todas
                  </button>
                )}
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="text-slate-200" size={32} />
                  </div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tudo em dia por aqui!</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {notifications.map((n) => (
                    <div 
                      key={n.id} 
                      className={`p-5 flex gap-4 hover:bg-slate-50 transition-colors cursor-pointer relative ${!n.read ? 'bg-primary/5' : ''}`}
                      onClick={() => markAsRead(n.id)}
                      style={!n.read ? { backgroundColor: `${config.primaryColor}05` } : {}}
                    >
                      {!n.read && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" style={{ backgroundColor: config.primaryColor }} />
                      )}
                      <div className="shrink-0 w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                        {getIcon(n.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <p className="font-black text-sm text-slate-900 truncate">{n.title}</p>
                          <span className="text-[9px] font-bold text-slate-400 whitespace-nowrap">
                            {isToday(n.date) ? 'Hoje' : 'Recente'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {n.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                Fique atenta aos alertas para uma gestão impecável
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationCenter;
