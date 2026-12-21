import { CardGridSkeleton } from '@/components/Skeletons';

export default function DestinationsLoading() {
  return <CardGridSkeleton columns={4} cards={8} />;
}
