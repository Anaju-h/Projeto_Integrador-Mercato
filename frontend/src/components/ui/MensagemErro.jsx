export default function MensagemErro({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-erro">
      {children}
    </p>
  );
}
