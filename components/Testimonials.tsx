// components/Testimonials.tsx
export default function Testimonials() {
  const t = [
    { name: "Dr. Maya Patel", text: "CuraLink saves me time by surfacing the right tests and summarizing notes quickly." },
    { name: "Sarah L., patient", text: "I found a great cardiologist in my area in under a minute." },
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {t.map((it) => (
        <blockquote key={it.name} className="bg-white rounded-xl p-6 shadow">
          <p className="text-gray-700">&ldquo;{it.text}&rdquo;</p>
          <div className="mt-4 text-sm font-medium">{it.name}</div>
        </blockquote>
      ))}
    </div>
  );
}
