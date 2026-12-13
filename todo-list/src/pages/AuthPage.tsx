import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api/axiosClient';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { user, isAuthenticated, login, register, logout } = useAuth();
  const navigate = useNavigate();

  const extractError = (err: unknown): string => {
    if (axios.isAxiosError(err)) {
      if (err.response?.data?.errors?.length) {
        return err.response.data.errors.join(', ');
      }
      if (err.response?.data?.message) {
        return err.response.data.message;
      }
      if (err.code === 'ERR_NETWORK') {
        return `ბექენდ სერვერთან კავშირი ვერ დამყარდა (${API_BASE_URL}). გაუშვით portfolio-backend (npm start).`;
      }
      return err.message;
    }
    return 'მოულოდნელი შეცდომა';
  };

  const handleModeSwitch = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError(null);
    setSuccessMsg(null);
  };

  const handleFillDemo = () => {
    setMode('login');
    setEmail('demo.user@example.com');
    setPassword('password123');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === 'register') {
      if (password.length < 6) {
        setError('პაროლი უნდა შედგებოდეს მინიმუმ 6 სიმბოლოსგან');
        return;
      }
      if (password !== confirmPassword) {
        setError('პაროლები ერთმანეთს არ ემთხვევა');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await login(email.trim(), password);
        setSuccessMsg(res.message || 'ავტორიზაცია წარმატებულია!');
      } else {
        const res = await register(username.trim(), email.trim(), password);
        setSuccessMsg(res.message || 'რეგისტრაცია წარმატებულია!');
      }

      setTimeout(() => {
        navigate('/#team');
      }, 650);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16">
        <div className="w-full max-w-md">
          <div className="mb-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 transition"
            >
              <i className="fa-solid fa-arrow-left text-xs"></i>
              <span>პორტფოლიოს მთავარ გვერდზე დაბრუნება</span>
            </Link>
          </div>

          {isAuthenticated && user && !successMsg ? (
            <Card className="p-6 sm:p-8 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mb-4 shadow-xs">
                <i className="fa-solid fa-shield-check"></i>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-1">
                ავტორიზაცია გავლილია
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mb-5">
                თქვენ უკვე სისტემაში ხართ შესული JWT ტოკენით
              </p>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left text-xs sm:text-sm space-y-2 mb-6">
                {user.username && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">მომხმარებელი:</span>
                    <span className="font-bold text-slate-900">{user.username}</span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">ელ-ფოსტა:</span>
                  <span className="font-bold text-slate-900 truncate">{user.email}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">როლი:</span>
                  <span className="font-bold text-blue-600 uppercase text-xs">{user.role}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate('/')}
                  icon="fa-solid fa-users"
                  className="flex-1"
                >
                  პორტფოლიოზე გადასვლა
                </Button>
                <Button
                  variant="danger"
                  size="md"
                  onClick={logout}
                  icon="fa-solid fa-right-from-bracket"
                  className="flex-1"
                >
                  გასვლა
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-6 sm:p-8 shadow-lg">
              <div className="text-center mb-6">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-lg shadow-md shadow-blue-500/25 mb-3">
                  <i className={`fa-solid ${mode === 'login' ? 'fa-right-to-bracket' : 'fa-user-plus'}`}></i>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  {mode === 'login' ? 'ანგარიშში შესვლა' : 'ახალი ანგარიშის შექმნა'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {mode === 'login'
                    ? 'გაიარეთ ავტორიზაცია დაცულ API მონაცემებზე წვდომისთვის'
                    : 'დარეგისტრირდით JWT ტოკენის მისაღებად და სერვისებით სარგებლობისთვის'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('login')}
                  className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-blue-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  შესვლა (Login)
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('register')}
                  className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-blue-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  რეგისტრაცია
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5 animate-fade-in">
                  <i className="fa-solid fa-circle-exclamation mt-0.5 shrink-0"></i>
                  <span>{error}</span>
                </div>
              )}

              {successMsg && (
                <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm flex items-start gap-2.5 animate-fade-in">
                  <i className="fa-solid fa-circle-check mt-0.5 shrink-0"></i>
                  <span>{successMsg} გადამისამართება...</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                {mode === 'register' && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">
                      მომხმარებლის სახელი (არასავალდებულო)
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="მაგ. saba_dev"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    ელ-ფოსტა <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@geolab.edu.ge"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    პაროლი <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="მინიმუმ 6 სიმბოლო"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                {mode === 'register' && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">
                      გაიმეორეთ პაროლი <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="გაიმეორეთ პაროლი"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={submitting}
                  icon={mode === 'login' ? 'fa-solid fa-right-to-bracket' : 'fa-solid fa-user-plus'}
                  className="w-full mt-2"
                >
                  {submitting
                    ? 'იტვირთება...'
                    : mode === 'login'
                      ? 'შესვლა'
                      : 'რეგისტრაცია'}
                </Button>
              </form>

              {mode === 'login' && (
                <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                  <p className="text-[11px] text-slate-500 mb-2">
                    სატესტო ანგარიში: <code className="bg-slate-100 px-1.5 py-0.5 rounded">demo.user@example.com</code> / <code className="bg-slate-100 px-1.5 py-0.5 rounded">password123</code>
                  </p>
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                  >
                    სატესტო მონაცემების შევსება
                  </button>
                </div>
              )}
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};
