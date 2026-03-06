
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
};

export const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

export const cleanPhone = (phone: string): string => {
  return phone.replace(/\D/g, '');
};

export const getWhatsAppLink = (phone: string, message: string): string => {
  const cleaned = cleanPhone(phone);
  const ddi = cleaned.startsWith('55') ? cleaned : `55${cleaned}`;
  return `https://wa.me/${ddi}?text=${encodeURIComponent(message)}`;
};
