import "./style.css";
export const metadata = {
  title: "Milon Engineering Academy",
  description: "Forward Deployed AI Engineer Masterclass",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
