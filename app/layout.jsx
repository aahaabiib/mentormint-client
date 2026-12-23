import "./style.css";
export const metadata = {
  title: "MentorMint • Personal mentoring",
  description: "Book a private hour with an expert.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
