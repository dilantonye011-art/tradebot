import HolidayBanner from "@/components/HolidayBanner";

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <HolidayBanner />
        {children}
      </body>
    </html>
  );
}
