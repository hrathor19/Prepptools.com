export const metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

// Login and OAuth callback render full-screen on their own; every other
// admin page gets the sidebar shell from app/admin/(panel)/layout.tsx.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
