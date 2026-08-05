'use client';
export default function Loader({ text }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="loader text-blue-500" />
      {text && <p className="text-sm text-slate-400 font-medium">{text}</p>}
    </div>
  );
}
