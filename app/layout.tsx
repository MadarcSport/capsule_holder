import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Forma Coffee | Capsule Organizer',
  description: 'Configure your compact espresso station in interactive 3D.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

