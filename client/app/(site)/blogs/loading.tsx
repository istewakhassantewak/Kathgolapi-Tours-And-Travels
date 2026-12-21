import { CardGridSkeleton } from '@/components/Skeletons';

export default function BlogsLoading() {
  return <CardGridSkeleton columns={3} cards={6} />;
}
