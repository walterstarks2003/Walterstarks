"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function DownloadContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order");
  const expired = searchParams.get("expired") === "true";

  if (expired) {
    return (
      <div className="min-h-screen bg-gray-50 py-20">
        <div className="max-w-lg mx-auto px-4 text-center">
          <div className="bg-white border border-gray-200 rounded-xl p-8">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-3">Link Expired</h2>
            <p className="text-gray-600">
              This download link has expired. Please contact us at support@d9studios.com to request a new link.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-20">
      <div className="max-w-lg mx-auto px-4 text-center">
        <div className="bg-white border border-gray-200 rounded-xl p-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-3">Your Painting is Ready</h2>
          <p className="text-gray-600 mb-6">
            Order #{orderId || "—"} is ready for download. Your high-res 3000&times;3000 px PNG file is below.
          </p>

          <button className="bg-gray-900 text-white font-medium px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors mb-4">
            Download Painting (PNG)
          </button>

          <p className="text-xs text-gray-400 mb-8">This link expires in 30 days. The file is yours to reprint forever.</p>

          <div className="border-t border-gray-100 pt-6">
            <h3 className="font-semibold text-sm mb-3">Printing Guide</h3>
            <div className="text-xs text-gray-500 text-left space-y-2">
              <p><strong>Costco Photo Center:</strong> Upload PNG, select 8&times;10 or 11&times;14, glossy finish.</p>
              <p><strong>Shutterfly:</strong> Upload PNG, choose canvas or framed print option.</p>
              <p><strong>Local Print Shop:</strong> Bring the PNG on a USB drive. Request archival matte paper.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DownloadPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>}>
      <DownloadContent />
    </Suspense>
  );
}
