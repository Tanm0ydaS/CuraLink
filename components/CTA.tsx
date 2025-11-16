// components/CTA.tsx
export default function CTA() {
  return (
    <section className="mt-16 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl p-8">
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h3 className="text-2xl font-semibold">Ready to get started?</h3>
          <p className="text-sm opacity-90">Find the right doctor, book appointments, and get AI-powered clinical support.</p>
        </div>
        <div className="flex gap-3">
          <a href="/doctors" className="px-5 py-3 bg-white text-indigo-700 rounded-lg font-medium">Find doctors</a>
          <a href="/appointments" className="px-5 py-3 border rounded-lg">My appointments</a>
        </div>
      </div>
    </section>
  );
}
