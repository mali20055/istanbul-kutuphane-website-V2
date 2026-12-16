import type { Metadata } from 'next';
import { WishList } from '@/components/wishlist/WishList';

export const metadata: Metadata = { title: 'Aranan kitaplar' };

export default function ArananPage() {
  return <WishList />;
}
