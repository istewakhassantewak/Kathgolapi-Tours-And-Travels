import { CardGridSkeleton } from '@/components/Skeletons';

export default function PackagesLoading() {
  return <CardGridSkeleton columns={3} cards={6} withSidebar />;
}
