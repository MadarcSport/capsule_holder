import type { Metadata } from 'next';
import './globals.css';
import './storefront.css';

export const metadata: Metadata = {
  title: 'Capsule Organizer | Forma Coffee',
  description: 'Explore the 40-capsule organizer, configure your finish in interactive 3D and discover the Forma Coffee concept collection.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
