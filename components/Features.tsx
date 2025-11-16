// components/Features.tsx
export default function Features() {
  const items = [
    {
      title: "AI-powered doctor matching",
      desc: "Embeddings + clinical context match you to doctors who best fit your needs — faster.",
      icon: "🔎",
    },
    {
      title: "Clinical insight for doctors",
      desc: "Automatically generate summaries and suggested tests from consultation notes.",
      icon: "🧾",
    },
    {
      title: "Secure messaging & booking",
      desc: "Book, message, and get reminders — privacy-first and reliable.",
      icon: "🔒",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
      {items.map((it) => (
        <div key={it.title} className="bg-white p-6 rounded-xl shadow">
          <div className="text-3xl">{it.icon}</div>
          <h3 className="mt-4 font-semibold">{it.title}</h3>
          <p className="mt-2 text-sm text-gray-600">{it.desc}</p>
        </div>
      ))}
    </div>
  );
}
