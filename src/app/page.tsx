import Link from "next/link";
import { PAINTING_TYPES, PROCESS_STEPS, FAQ_ITEMS } from "@/lib/constants";
import { EmailCapture } from "@/components/email-capture";
import { FaqSection } from "@/components/faq-section";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="gradient-hero text-white py-24 md:py-36">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Your line. One painting. Forever.
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10">
            Cinematic art created for the moment you crossed.
          </p>
          <Link
            href="/customize"
            className="inline-block bg-white text-gray-900 font-semibold px-8 py-4 rounded-lg text-lg hover:bg-gray-100 transition-colors"
          >
            Create line painting &rarr;
          </Link>
        </div>
      </section>

      {/* Probate Season */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Probate Season
            </p>
            <p className="text-gray-600">
              Fall: Aug&ndash;Sept &middot; Spring: Feb&ndash;March
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: "48hr Turnaround", desc: "Your painting delivered within two days of ordering." },
              { label: "$45\u2013$85", desc: "High-res digital file. Print unlimited copies forever." },
              { label: "Unlimited Reprints", desc: "The file is yours. Print at any size, any time, any printer." },
            ].map((item) => (
              <div key={item.label} className="bg-white border border-gray-200 rounded-xl p-6 text-center">
                <h3 className="text-lg font-semibold mb-2">{item.label}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Understanding the Line */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold mb-6">Understanding the Line</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            In Divine Nine culture, a <strong>line</strong> is your pledge class &mdash; everyone who crossed together at the same time.
            The <strong>probate</strong> is the public reveal ceremony where your entire line comes out to campus.
          </p>
          <p className="text-gray-600 leading-relaxed">
            A line painting captures that moment forever. Not a group photo &mdash; a cinematic work of art
            with every name, your chapter, your year. One painting for your entire line to share.
          </p>
        </div>
      </section>

      {/* Painting Tiers */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Choose Your Painting</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {PAINTING_TYPES.map((tier) => (
              <div
                key={tier.id}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col"
              >
                <div className={`h-48 ${tier.id === "full-line" ? "gradient-cinematic" : tier.id === "individual" ? "gradient-abstract" : "gradient-elegant"}`} />
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-semibold mb-1">{tier.name}</h3>
                  <p className="text-2xl font-bold mb-3">${tier.price}</p>
                  <p className="text-sm text-gray-600 mb-4 flex-1">{tier.details}</p>
                  <Link
                    href={`/customize?type=${tier.id}`}
                    className="block text-center bg-gray-900 text-white font-medium py-3 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    Get started &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Process */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="space-y-8">
            {PROCESS_STEPS.map((s) => (
              <div key={s.step} className="flex items-start gap-5">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-bold">
                  {s.step}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{s.title}</h3>
                  <p className="text-gray-600 text-sm">{s.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What's Included */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold mb-10">What&rsquo;s Included</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "High-Res Digital File", desc: "3000\u00d73000 px PNG. Print-ready for any size from 5\u00d77 to 24\u00d736." },
              { title: "48-Hour Turnaround", desc: "From order to delivery in two days. Rush orders available." },
              { title: "Human-Curated AI Art", desc: "Not just algorithms. Every painting is reviewed and refined by a human." },
            ].map((item) => (
              <div key={item.title}>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About D9 */}
      <section id="about" className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold mb-6">100+ Years of Excellence</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            The Divine Nine represents over a century of service, scholarship, and sisterhood/brotherhood.
            From the founding of Alpha Phi Alpha in 1906 to the continued growth of all nine organizations,
            D9 culture is built on legacy.
          </p>
          <p className="text-gray-600 leading-relaxed mb-4">
            The probate is more than a ceremony &mdash; it&rsquo;s the moment of transformation.
            The moment your line steps out together for the first time.
          </p>
          <p className="text-gray-600 leading-relaxed">
            A line painting is a keepsake of that moment. Not a photo, not a video &mdash;
            a work of art that captures the energy, the pride, and the bond of your line.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center mb-10">Frequently Asked Questions</h2>
          <FaqSection items={FAQ_ITEMS} />
        </div>
      </section>

      {/* Email Capture */}
      <section className="py-20">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">Get Early Access</h2>
          <p className="text-gray-600 mb-8">
            Join the probate season list. Be first to know when we&rsquo;re accepting orders for
            Fall and Spring crossing seasons.
          </p>
          <EmailCapture />
        </div>
      </section>
    </>
  );
}
