import { AlertTriangle } from 'lucide-react';

export default function MensagemErro({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="flex items-start gap-2.5 rounded-[12px] border border-[#F7CFCB] bg-erro-suave px-4 py-3 text-sm font-medium text-[#7A1A12]">
      <AlertTriangle size={17} className="mt-px flex-none text-erro" />{children}
    </p>
  );
}
