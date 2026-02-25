import React, { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useTranslation } from '../i18n';
import { FiArrowRight } from 'react-icons/fi';

export const AuthPage: React.FC<{ mode: 'login' | 'signup' }> = ({ mode }) => {
  const t = useTranslation();
  const { login, signup, setView } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('يرجى ملء جميع الحقول');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('يرجى إدخال الاسم');
        return;
      }
      if (password !== confirmPassword) {
        setError('كلمات المرور غير متطابقة');
        return;
      }
      if (password.length < 6) {
        setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
      }
      signup(name, email, password);
    } else {
      login(email, password);
    }
  };

  const isLogin = mode === 'login';

  return (
    <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center px-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div
            className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-2xl font-bold text-white mb-4 cursor-pointer"
            onClick={() => setView('landing')}
          >
            R
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {isLogin ? t.auth.login : t.auth.signup}
          </h1>
          <p className="text-base text-gray-400">
            {isLogin ? 'أدخل بياناتك للوصول إلى مشاريعك' : 'أنشئ حسابك وابدأ البناء'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-2xl p-8 space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t.auth.name}</label>
              <input
                type="text"
                className="w-full bg-[#0f0f1a] text-white text-base px-4 py-3.5 rounded-xl border border-[#3a3a5a] focus:border-blue-500 outline-none transition-colors"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="محمد أحمد"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">{t.auth.email}</label>
            <input
              type="email"
              className="w-full bg-[#0f0f1a] text-white text-base px-4 py-3.5 rounded-xl border border-[#3a3a5a] focus:border-blue-500 outline-none transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">{t.auth.password}</label>
            <input
              type="password"
              className="w-full bg-[#0f0f1a] text-white text-base px-4 py-3.5 rounded-xl border border-[#3a3a5a] focus:border-blue-500 outline-none transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              dir="ltr"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t.auth.confirmPassword}</label>
              <input
                type="password"
                className="w-full bg-[#0f0f1a] text-white text-base px-4 py-3.5 rounded-xl border border-[#3a3a5a] focus:border-blue-500 outline-none transition-colors"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
              />
            </div>
          )}

          {error && (
            <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl text-base font-bold transition-colors"
          >
            {isLogin ? t.auth.loginButton : t.auth.signupButton}
          </button>

          {isLogin && (
            <button
              type="button"
              className="w-full text-sm text-blue-400 hover:text-blue-300 transition-colors"
              onClick={() => {}}
            >
              {t.auth.forgotPassword}
            </button>
          )}
        </form>

        {/* Switch mode */}
        <div className="text-center mt-6 text-base text-gray-400">
          {isLogin ? t.auth.noAccount : t.auth.hasAccount}{' '}
          <button
            className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
            onClick={() => setView(isLogin ? 'signup' : 'login')}
          >
            {isLogin ? t.auth.signupButton : t.auth.loginButton}
          </button>
        </div>

        {/* Back to landing */}
        <div className="text-center mt-4">
          <button
            className="text-sm text-gray-500 hover:text-gray-300 flex items-center justify-center gap-2 mx-auto transition-colors"
            onClick={() => setView('landing')}
          >
            <FiArrowRight size={14} />
            العودة للصفحة الرئيسية
          </button>
        </div>
      </div>
    </div>
  );
};
