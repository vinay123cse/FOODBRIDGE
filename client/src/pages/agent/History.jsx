import { useState } from 'react';
import { Link } from 'react-router-dom';
import { History as HistoryIcon } from 'lucide-react';
import { PageHeader, Pagination, Table, Th, Td } from '../../components/Common';
import { EmptyState, Skeleton } from '../../components/ui';
import { useApi } from '../../lib/hooks';
import { fmtDate } from '../../lib/utils';

export default function AgentHistory() {
  const [page, setPage] = useState(1);
  const { data, loading } = useApi('/agent/history', { page, limit: 10 });
  return (
    <>
      <PageHeader title="Collection history" />
      {loading && !data ? <Skeleton className="h-48" /> : data.items.length === 0 ? <EmptyState icon={HistoryIcon} title="No collections yet" text="Completed pickups will show up here." /> : (
        <>
          <Table>
            <thead><tr><Th>Code</Th><Th>Food</Th><Th>Donor</Th><Th>Servings</Th><Th>Collected</Th></tr></thead>
            <tbody>{data.items.map((d) => (
              <tr key={d._id}><Td className="font-mono text-xs"><Link className="hover:underline" to={`/agent/donations/${d._id}`}>{d.code}</Link></Td><Td>{d.foodType}</Td><Td>{d.donor?.name}</Td><Td className="font-mono">{d.servings}</Td><Td className="font-mono text-xs text-muted">{fmtDate(d.collectedAt)}</Td></tr>))}
            </tbody>
          </Table>
          <Pagination page={data.page} pages={data.pages} total={data.total} onChange={setPage} />
        </>
      )}
    </>
  );
}
