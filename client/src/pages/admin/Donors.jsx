import { Users } from 'lucide-react';
import { PageHeader, Table, Th, Td } from '../../components/Common';
import { EmptyState, Skeleton } from '../../components/ui';
import { useApi } from '../../lib/hooks';
import { fmtDay } from '../../lib/utils';

export default function Donors() {
  const { data, loading } = useApi('/admin/donors');
  return (
    <>
      <PageHeader title="Donors" subtitle="Everyone who has joined to give." />
      {loading && !data ? <Skeleton className="h-48" /> : data.donors.length === 0 ? <EmptyState icon={Users} title="No donors yet" /> : (
        <Table>
          <thead><tr><Th>Name</Th><Th>City</Th><Th>Phone</Th><Th>Donations</Th><Th>Servings</Th><Th>Joined</Th></tr></thead>
          <tbody>{data.donors.map((d) => (
            <tr key={d._id}><Td><p className="font-medium">{d.name}</p><p className="text-xs text-muted">{d.email}</p></Td><Td>{d.city || '-'}</Td><Td className="font-mono text-xs">{d.phone || '-'}</Td><Td className="font-mono">{d.donations}</Td><Td className="font-mono">{d.servings}</Td><Td className="font-mono text-xs text-muted">{fmtDay(d.createdAt)}</Td></tr>))}
          </tbody>
        </Table>
      )}
    </>
  );
}
