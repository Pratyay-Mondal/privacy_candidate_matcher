import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DatenschutzMatch — Privacy-First AI Candidate Matcher',
  description: '100% Local LLM Resume Screening & PII Anonymization for German HR (GDPR & EU AI Act Compliant)',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}

