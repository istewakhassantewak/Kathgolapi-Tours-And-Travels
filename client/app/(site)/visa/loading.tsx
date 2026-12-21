import { CardGridSkeleton } from '@/components/Skeletons';

export default function VisaLoading() {
  return <CardGridSkeleton columns={3} cards={6} withFilterBar />;
}
