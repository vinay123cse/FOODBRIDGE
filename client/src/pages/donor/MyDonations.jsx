import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, Plus } from 'lucide-react';
import { PageHeader, Filters, Pagination, Table, Th, Td } from '../../components/Common';
import { StatusPill } from '../../components/StatusPill';
import { Button, EmptyState, Skeleton } from '../../components/ui';
import { useApi, useDebounced } from '../../lib/hooks';
import { fmtDate } from '../../lib/utils';

export default function MyDonations() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounced(q);
  useEffect(() => { setPage(1); }, [dq, status]);
  const { data, loading } = useApi('/donations/mine', { q: dq || undefined, status: status || undefined, page, limit: 10 });

  return (
    <>
      <PageHeader title="My donations" subtitle="Current and past donations." actions={<Link to="/donor/new"><Button><Plus className="h-4 w-4" />New</Button></Link>} />
      <Filters q={q} setQ={setQ} status={status} setStatus={setStatus} />
      {loading && !data ? <Skeleton className="h-64" /> : data?.items.length === 0 ? (
        <EmptyState icon={Inbox} title="Nothing here" text="No donations match your filters." />
      ) : (
        <>
          <Table>
            <thead><tr><Th>Code</Th><Th>Food</Th><Th>Servings</Th><Th>Status</Th><Th>Agent</Th><Th>Created</Th></tr></thead>
            <tbody>
              {data.items.map((d) => (
                <tr key={d._id} className="hover:bg-subtle/50">
                  <Td className="font-mono text-xs"><Link className="hover:underline" to={`/donor/donations/${d._id}`}>{d.code}</Link></Td>
                  <Td>{d.foodType}</Td><Td className="font-mono">{d.servings}</Td>
                  <Td><StatusPill status={d.status} /></Td>
                  <Td className="text-muted">{d.agent?.name || '-'}</Td>
                  <Td className="font-mono text-xs text-muted">{fmtDate(d.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination page={data.page} pages={data.pages} total={data.total} onChange={setPage} />
        </>
      )}
    </>
  );
}
