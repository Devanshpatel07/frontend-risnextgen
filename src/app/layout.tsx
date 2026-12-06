import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ModalProvider } from '@/context/ModalContext';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { GlobalModalsHost } from '@/components/GlobalModalsHost';

export const metadata: Metadata = {
  title: 'RIS NextGen — Upgrade Your Skills. Build Your Next-Gen Career.',
  description:
    'RIS NextGen delivers 100% online mentor-led cohorts, live sessions at 6:00 PM IST, interactive Learning Management System (LMS), capstone projects, and career support.',
  icons: {
    icon: '/logo.jpg',
    apple: '/logo.jpg'
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Rajdhani:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-[#0A1A33] antialiased selection:bg-[#00A8F0]/20 selection:text-[#0B3A8C]">
        <AuthProvider>
          <ToastProvider>
            <ModalProvider>
              {children}
              <GlobalModalsHost />
            </ModalProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
