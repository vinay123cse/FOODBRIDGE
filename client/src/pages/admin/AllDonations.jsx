import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Package } from 'lucide-react';
import { PageHeader, Filters, Pagination, Table, Th, Td } from '../../components/Common';
import { StatusPill } from '../../components/StatusPill';
import { Button, EmptyState, Skeleton } from '../../components/ui';
import { useApi, useDebounced } from '../../lib/hooks';
import { api } from '../../lib/api';
import { fmtDate } from '../../lib/utils';

export default function AllDonations() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounced(q);
  useEffect(() => { setPage(1); }, [dq, status]);
  const { data, loading } = useApi('/admin/donations', { q: dq || undefined, status: status || undefined, page, limit: 12 });

  const exportCsv = async () => {
    const res = await api.get('/admin/donations/export.csv', { params: { status: status || undefined }, responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = Object.assign(document.createElement('a'), { href: url, download: 'donations.csv' });
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader title="All donations" actions={<Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" />Export CSV</Button>} />
      <Filters q={q} setQ={setQ} status={status} setStatus={setStatus} />
      {loading && !data ? <Skeleton className="h-64" /> : data?.items.length === 0 ? <EmptyState icon={Package} title="No donations found" /> : (
        <>
          <Table>
            <thead><tr><Th>Code</Th><Th>Food</Th><Th>Donor</Th><Th>Agent</Th><Th>City</Th><Th>Status</Th><Th>Created</Th></tr></thead>
            <tbody>{data.items.map((d) => (
              <tr key={d._id} className="hover:bg-subtle/50">
                <Td className="font-mono text-xs"><Link className="hover:underline" to={`/admin/donations/${d._id}`}>{d.code}</Link></Td>
                <Td>{d.foodType} <span className="font-mono text-xs text-muted">x{d.servings}</span></Td>
                <Td>{d.donor?.name}</Td><Td className="text-muted">{d.agent?.name || '-'}</Td><Td>{d.address.city}</Td>
                <Td><StatusPill status={d.status} /></Td><Td className="font-mono text-xs text-muted">{fmtDate(d.createdAt)}</Td>
              </tr>))}
            </tbody>
          </Table>
          <Pagination page={data.page} pages={data.pages} total={data.total} onChange={setPage} />
        </>
      )}
    </>
  );
}
