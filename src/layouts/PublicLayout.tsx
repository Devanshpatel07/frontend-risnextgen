import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-white text-[#0A1A33] overflow-x-hidden w-full max-w-full">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
