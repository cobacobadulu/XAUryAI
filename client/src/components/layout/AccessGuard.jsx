// client/src/components/layout/AccessGuard.jsx
import { useState, useEffect } from 'react';

// ==========================================
// ATUR KEY YANG SAH DI SINI
// ==========================================
const VALID_KEYS = ['XAUryAI-2026', 'RYFX-VIP', 'GOLD-ACCESS'];
const STORAGE_KEY = 'xauryai-access-key';

export default function AccessGuard({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inputKey, setInputKey] = useState('');
  const [error, setError] = useState('');

  // Cek apakah user sudah pernah memasukkan key yang benar
  useEffect(() => {
    const savedKey = localStorage.getItem(STORAGE_KEY);
    if (savedKey && VALID_KEYS.includes(savedKey)) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!inputKey.trim()) {
      setError('Key tidak boleh kosong.');
      return;
    }

    if (VALID_KEYS.includes(inputKey.trim())) {
      localStorage.setItem(STORAGE_KEY, inputKey.trim());
      setIsAuthenticated(true);
    } else {
      setError('Access Key tidak valid. Silakan coba lagi.');
    }
  };

  // Jika sudah login, tampilkan isi website
  if (isAuthenticated) {
    return children;
  }

  // Jika belum login, tampilkan Pop-up
  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#0a0a0a] px-4 font-sans">
      {/* Efek Background Cahaya */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-cyan/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative w-full max-w-md bg-dark-card border border-dark-border rounded-2xl shadow-2xl overflow-hidden">
        {/* Bagian Atas (Header) */}
        <div className="p-6 pb-0 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-gold-light via-gold to-gold-dark rounded-2xl flex items-center justify-center shadow-glow">
            <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current text-black">
              <path d="M12 1C8.676 1 6 3.676 6 7v2H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V11a2 2 0 00-2-2h-2V7c0-3.324-2.676-6-6-6zm0 2c2.276 0 4 1.724 4 4v2H8V7c0-2.276 1.724-4 4-4zm0 10a2 2 0 110 4 2 2 0 010-4z" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-white mb-2 tracking-tight">XAUryAI Access</h1>
          <p className="text-sm text-gray-400">
            Website ini dilindungi. Silakan masukkan Access Key Anda untuk melanjutkan.
          </p>
        </div>

        {/* Form Input */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <input
              type="password"
              placeholder="Masukkan Access Key"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-dark-border rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all text-center font-mono tracking-widest"
            />
            {error && (
              <p className="mt-2 text-xs text-sell text-center font-medium animate-pulse">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gold text-black font-bold rounded-xl hover:bg-gold-light transition-all active:scale-[0.98] shadow-glow-sm"
          >
            Unlock Dashboard
          </button>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#0a0a0a]/50 border-t border-dark-border text-center">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">
            Powered by XAUryAI Security
          </p>
        </div>
      </div>
    </div>
  );
}
