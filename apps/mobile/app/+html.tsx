import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="vi">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <title>Apex — Trải nghiệm văn hóa Việt</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap"
          rel="stylesheet"
        />
        <ScrollViewStyleReset />
        <style>{`
          html, body, #root {
            height: 100%;
            background-color: #EDE6D3;
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
          }
          input, textarea, select {
            outline: none !important;
          }
          input:focus, textarea:focus, select:focus, [role="textbox"]:focus {
            outline: none !important;
            outline-width: 0 !important;
            box-shadow: none !important;
          }
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}
