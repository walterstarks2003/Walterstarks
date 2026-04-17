import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-white font-bold text-lg mb-3">D9 STUDIOS</h3>
            <p className="text-sm leading-relaxed">
              Cinematic art for the moment you crossed. Custom probate paintings for Divine Nine organizations.
            </p>
          </div>
          <div>
            <h4 className="text-white font-medium text-sm mb-3">Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/customize" className="hover:text-white transition-colors">Shop</Link></li>
              <li><Link href="/#faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/#about" className="hover:text-white transition-colors">Culture</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">My Orders</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium text-sm mb-3">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-6 text-xs text-center">
          <p>&copy; {new Date().getFullYear()} D9 Studios. All rights reserved.</p>
          <p className="mt-1">AI-generated art with cultural curation. Not official NPHC merchandise.</p>
        </div>
      </div>
    </footer>
  );
}
