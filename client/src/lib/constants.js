import { Clock, CheckCircle2, UserCheck, PackageCheck, XCircle, Ban } from 'lucide-react';

export const STATUS = {
  pending: { label: 'Pending', color: 'pending', icon: Clock },
  accepted: { label: 'Accepted', color: 'accepted', icon: CheckCircle2 },
  assigned: { label: 'Assigned', color: 'assigned', icon: UserCheck },
  collected: { label: 'Collected', color: 'collected', icon: PackageCheck },
  rejected: { label: 'Rejected', color: 'rejected', icon: XCircle },
  cancelled: { label: 'Cancelled', color: 'muted', icon: Ban },
};
export const STEPS = ['pending', 'accepted', 'assigned', 'collected'];
export const STATUS_OPTIONS = Object.keys(STATUS);
