export function Pager({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm md:px-5">
      <button disabled={page === 0} onClick={() => onChange(page - 1)} className="rounded-lg px-3 py-1.5 font-semibold text-forest-700 hover:bg-forest-50 disabled:text-muted disabled:hover:bg-transparent">← Anterior</button>
      <span className="tabular text-muted">Página {page + 1} de {totalPages}</span>
      <button disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)} className="rounded-lg px-3 py-1.5 font-semibold text-forest-700 hover:bg-forest-50 disabled:text-muted disabled:hover:bg-transparent">Siguiente →</button>
    </div>
  )
}
