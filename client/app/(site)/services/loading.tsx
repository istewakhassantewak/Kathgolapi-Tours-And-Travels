import { CardGridSkeleton } from '@/components/Skeletons';

export default function ServicesLoading() {
  return <CardGridSkeleton columns={3} cards={6} />;
}
