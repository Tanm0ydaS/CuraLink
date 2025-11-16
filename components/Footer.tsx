// components/Footer.tsx
export default function Footer() {
  return (
    <footer className="mt-20 pb-12 pt-8 text-sm text-gray-500">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div>© {new Date().getFullYear()} CuraLink — AI-assisted healthcare</div>
        <div className="flex gap-6">
          <a href="/privacy" className="hover:underline">Privacy</a>
          <a href="/terms" className="hover:underline">Terms</a>
        </div>
      </div>
    </footer>
  );
}
