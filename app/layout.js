import "./globals.css";

export const metadata = {
  title: "오늘 뭐 해먹지?",
  description: "냉장고 재료로 AI가 레시피를 추천해드려요",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css"
        />
        <meta name="theme-color" content="#121110" />
      </head>
      <body>{children}</body>
    </html>
  );
}
