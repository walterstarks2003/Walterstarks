"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ORGANIZATIONS, PAINTING_TYPES, STYLE_OPTIONS } from "@/lib/constants";

interface FormData {
  organization: string;
  chapter: string;
  crossingYear: string;
  paintingType: string;
  lineMembers: string;
  stylePreference: string;
  customText: string;
}

function CustomizeForm() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>({
    organization: "",
    chapter: "",
    crossingYear: "",
    paintingType: searchParams.get("type") || "full-line",
    lineMembers: "",
    stylePreference: "cinematic",
    customText: "",
  });

  const update = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const selectedTier = PAINTING_TYPES.find((t) => t.id === form.paintingType);
  const selectedStyle = STYLE_OPTIONS.find((s) => s.id === form.stylePreference);

  const canProceedStep1 = form.organization && form.chapter && form.crossingYear && form.paintingType;
  const canProceedStep2 = form.stylePreference && (form.paintingType === "org-legacy" || form.lineMembers.trim());

  const handleSubmit = () => {
    const orderData = { ...form, price: selectedTier?.price };
    const params = new URLSearchParams();
    params.set("data", btoa(JSON.stringify(orderData)));
    window.location.href = `/checkout?${params.toString()}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  step >= s ? "bg-gray-900 text-white" : "bg-gray-200 text-gray-500"
                }`}
              >
                {s}
              </div>
              {s < 3 && <div className={`w-12 h-0.5 ${step > s ? "bg-gray-900" : "bg-gray-200"}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-2">Tell us about your crossing</h2>
            <p className="text-gray-500 text-sm mb-8">Step 1 of 3: Basic information</p>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Organization
                </label>
                <select
                  value={form.organization}
                  onChange={(e) => update("organization", e.target.value)}
                  className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                >
                  <option value="">Select your organization</option>
                  {ORGANIZATIONS.map((org) => (
                    <option key={org.name} value={org.name}>{org.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Chapter
                </label>
                <input
                  type="text"
                  value={form.chapter}
                  onChange={(e) => update("chapter", e.target.value)}
                  placeholder="e.g., FAU Omicron Gamma"
                  className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Crossing Year
                </label>
                <input
                  type="text"
                  value={form.crossingYear}
                  onChange={(e) => update("crossingYear", e.target.value)}
                  placeholder="e.g., Fall 2025 or Spring 2026"
                  className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Painting Type
                </label>
                <div className="space-y-3">
                  {PAINTING_TYPES.map((type) => (
                    <label
                      key={type.id}
                      className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                        form.paintingType === type.id
                          ? "border-gray-900 bg-gray-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paintingType"
                        value={type.id}
                        checked={form.paintingType === type.id}
                        onChange={(e) => update("paintingType", e.target.value)}
                        className="mt-0.5"
                      />
                      <div>
                        <span className="font-medium text-sm">{type.name}</span>
                        <span className="text-sm text-gray-500 ml-2">${type.price}</span>
                        <p className="text-xs text-gray-500 mt-1">{type.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1}
              className="w-full mt-8 bg-gray-900 text-white font-medium py-3 rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Continue &rarr;
            </button>
          </div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-2">Personalize your painting</h2>
            <p className="text-gray-500 text-sm mb-8">Step 2 of 3: Details &amp; style</p>

            <div className="space-y-6">
              {form.paintingType !== "org-legacy" && (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Line Members&rsquo; Names
                  </label>
                  <textarea
                    value={form.lineMembers}
                    onChange={(e) => update("lineMembers", e.target.value)}
                    placeholder="Enter names separated by commas (e.g., Marcus, Tiffany, Jamal, Keisha)"
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {form.paintingType === "full-line"
                      ? "Include all line members. Everyone gets the same painting."
                      : "Include your name and optionally your line members."}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Style Preference
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {STYLE_OPTIONS.map((style) => (
                    <label
                      key={style.id}
                      className={`cursor-pointer rounded-lg overflow-hidden border-2 transition-colors ${
                        form.stylePreference === style.id
                          ? "border-gray-900"
                          : "border-transparent hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="style"
                        value={style.id}
                        checked={form.stylePreference === style.id}
                        onChange={(e) => update("stylePreference", e.target.value)}
                        className="sr-only"
                      />
                      <div className={`h-20 ${style.gradient}`} />
                      <div className="p-3 bg-white">
                        <p className="text-sm font-medium">{style.name}</p>
                        <p className="text-xs text-gray-500">{style.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Custom Text (Optional)
                </label>
                <input
                  type="text"
                  value={form.customText}
                  onChange={(e) => update("customText", e.target.value.slice(0, 50))}
                  placeholder="Add a motto, date, or special phrase"
                  maxLength={50}
                  className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
                <p className="text-xs text-gray-400 mt-1">{form.customText.length}/50 characters</p>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setStep(1)}
                className="flex-1 border border-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                &larr; Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!canProceedStep2}
                className="flex-1 bg-gray-900 text-white font-medium py-3 rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Continue &rarr;
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Preview + Payment */}
        {step === 3 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-2">Your painting is ready</h2>
            <p className="text-gray-500 text-sm mb-8">Step 3 of 3: Review &amp; checkout</p>

            {/* Preview */}
            <div className={`rounded-xl overflow-hidden mb-8 ${selectedStyle?.gradient || "gradient-cinematic"}`}>
              <div className="h-64 md:h-80 flex flex-col items-center justify-center text-white p-8">
                <p className="text-lg font-semibold mb-2 text-center">
                  {form.organization}
                </p>
                <p className="text-sm opacity-80 mb-4">{form.chapter} &middot; {form.crossingYear}</p>
                {form.lineMembers && (
                  <p className="text-xs opacity-70 text-center max-w-md">
                    {form.lineMembers}
                  </p>
                )}
                {form.customText && (
                  <p className="text-sm italic mt-4 opacity-80">&ldquo;{form.customText}&rdquo;</p>
                )}
              </div>
            </div>

            <p className="text-xs text-gray-400 text-center mb-6">
              This is a preview. AI will generate the final artwork based on your selections.
            </p>

            {/* Order Summary */}
            <div className="border border-gray-200 rounded-lg p-5 mb-8">
              <h3 className="font-semibold text-sm mb-4">Order Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{selectedTier?.name}</span>
                  <span className="font-medium">${selectedTier?.price}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Organization</span>
                  <span>{form.organization}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Style</span>
                  <span className="capitalize">{form.stylePreference}</span>
                </div>
                <div className="border-t border-gray-100 pt-2 mt-2">
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>${selectedTier?.price}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 border border-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                &larr; Back
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 bg-gray-900 text-white font-medium py-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Proceed to checkout &rarr;
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CustomizePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>}>
      <CustomizeForm />
    </Suspense>
  );
}
