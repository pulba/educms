import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<string | null>(null);

  // Check for error query params from OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    if (error) {
      const messages: Record<string, string> = {
        google_denied: "Login dibatalkan oleh pengguna.",
        missing_params: "Parameter login tidak lengkap.",
        csrf_failed: "Validasi keamanan gagal. Silakan coba lagi.",
        token_exchange: "Gagal memverifikasi dengan Google. Coba lagi.",
        no_id_token: "Token Google tidak valid.",
        no_email: "Akun Google tidak memiliki email.",
        user_not_found: "Akun tidak ditemukan di sistem.",
        account_disabled: "Akun Anda telah dinonaktifkan. Hubungi administrator.",
        not_registered: "Akun tidak terdaftar. Hubungi administrator untuk mendapatkan akses.",
        server_error: "Terjadi kesalahan server. Coba lagi nanti.",
      };
      setErrorMessage(messages[error] || "Terjadi kesalahan saat login.");
      setErrorType(error);
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setErrorMessage(null);
    setErrorType(null);
    // Server-side redirect — navigates to Google OAuth consent screen
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="bg-white w-full max-w-[440px] rounded-2xl shadow-xl border border-slate-300 p-8 md:p-10 flex flex-col items-center">
      {/* Logo Section */}
      <div className="flex flex-col items-center mb-6">
        <div className="w-14 h-14 bg-blue-900 rounded-full flex items-center justify-center mb-3 text-white shadow-md">
          <span className="material-symbols-outlined text-3xl">school</span>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-blue-900 tracking-tight">EduCMS Admin</h2>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className={`w-full mb-6 p-4 rounded-xl flex items-start gap-3 animate-in slide-in-from-top-2 duration-300 ${
          errorType === 'not_registered' || errorType === 'account_disabled'
            ? 'bg-amber-50 border-2 border-amber-300'
            : 'bg-red-50 border border-red-200'
        }`}>
          <span className={`material-symbols-outlined text-lg mt-0.5 shrink-0 ${
            errorType === 'not_registered' || errorType === 'account_disabled'
              ? 'text-amber-600'
              : 'text-red-500'
          }`}>
            {errorType === 'not_registered' ? 'person_off' : errorType === 'account_disabled' ? 'block' : 'error'}
          </span>
          <div>
            <p className={`text-sm font-bold ${
              errorType === 'not_registered' || errorType === 'account_disabled'
                ? 'text-amber-800'
                : 'text-red-700'
            }`}>{errorMessage}</p>
            {errorType === 'not_registered' && (
              <p className="text-xs text-amber-600 mt-1.5 leading-relaxed">
                Untuk mendapatkan akses, silakan hubungi administrator sekolah agar email Google Anda didaftarkan ke dalam sistem.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Login Info */}
      <div className="w-full mb-6">
        <p className="text-sm text-slate-500 text-center leading-relaxed">
          Masuk menggunakan akun Google yang telah didaftarkan oleh administrator.
        </p>
      </div>

      {/* Google Login Button */}
      <button 
        className="w-full h-12 bg-white text-slate-700 border border-slate-300 rounded-lg font-bold text-base hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md active:scale-[0.98]" 
        onClick={handleGoogleLogin}
        disabled={isLoading}
        type="button"
      >
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-blue-900" />
        ) : (
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
          </svg>
        )}
        <span>Masuk dengan Google</span>
      </button>

      <p className="mt-8 text-center text-[10px] text-slate-400 font-medium tracking-wide">
        Hanya akun dengan hak akses admin yang diizinkan masuk.
      </p>
    </div>
  );
}
