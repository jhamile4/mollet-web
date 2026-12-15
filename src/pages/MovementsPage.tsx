import { useState } from 'react'
import { api, friendlyError } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { MovementRow } from '../components/MovementRow'
import { Pager } from '../components/Pager'
import { Card, ErrorBanner, PageHeader, Skeleton } from '../components/ui'

const SIZE = 10

export function MovementsPage() {
  const [page, setPage] = useState(0)
  const { data, error, loading } = useAsync(() => api.movements(page, SIZE), [page])

  return (
    <>
      <PageHeader title="Movimientos" subtitle={data ? `${data.totalElements} movimientos en total` : 'Historial de recargas y transferencias.'} />
      {error ? (
        <ErrorBanner {...friendlyError(error)} />
      ) : (
        <Card className="overflow-hidden">
          {loading ? (
            <div className="space-y-3 p-5">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>
          ) : data!.content.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-muted">Todavía no tienes movimientos.</p>
          ) : (
            <ul className="divide-y divide-line">{data!.content.map((m) => <MovementRow key={m.id} m={m} />)}</ul>
          )}
          {data && <Pager page={data.page} totalPages={data.totalPages} onChange={setPage} />}
        </Card>
      )}
    </>
  )
}
