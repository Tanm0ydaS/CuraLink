// app/page.tsx
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import DoctorCarousel from "@/components/DoctorCarousel";
import Testimonials from "@/components/Testimonials";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-linear-to-b from-white to-gray-50 text-gray-900">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* <nav className="flex items-center justify-between py-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-linear-to-br from-indigo-600 to-purple-600 shadow-lg flex items-center justify-center text-white font-semibold">
              CL
            </div>
            <div>
              <div className="font-bold">CuraLink</div>
              <div className="text-xs text-gray-500 -mt-0.5">AI-assisted healthcare</div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <a href="/doctors" className="hidden md:inline-block px-4 py-2 rounded-lg border hover:bg-gray-50">Browse doctors</a>
            <a href="/admin" className="hidden md:inline-block px-4 py-2 rounded-lg">Admin</a>
            <div className="w-10 h-10 rounded-full bg-linear-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-medium">T</div>
          </div>
        </nav> */}

        <Hero />

        <section aria-labelledby="features-heading" className="mt-16">
          <h2 id="features-heading" className="text-lg font-semibold text-gray-700">Why CuraLink</h2>
          <Features />
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-semibold mb-4">Top doctors recommended for you</h2>
          <DoctorCarousel />
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-semibold mb-6">What clinicians say</h2>
          <Testimonials />
        </section>

        <CTA />

        <Footer />
      </div>
    </main>
  );
}
