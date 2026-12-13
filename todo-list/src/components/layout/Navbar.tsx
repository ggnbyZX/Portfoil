import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { navigationLinks } from '../../data/portfolioData';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const isAuthRoute = ['/auth', '/login', '/register'].includes(location.pathname);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      if (isAuthRoute) return;

      const sections = ['hero', 'about', 'skills', 'projects', 'team', 'experience', 'contact'];
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isAuthRoute]);

  const closeMenu = () => setMobileMenuOpen(false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    closeMenu();
    if (isAuthRoute) {
      e.preventDefault();
      navigate(`/${href}`);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs'
          : 'bg-white/80 backdrop-blur-xs border-b border-slate-200/50'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-2.5 text-xl font-extrabold text-blue-600 tracking-tight hover:opacity-90 transition group"
          >
            <span className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-xl flex items-center justify-center text-sm shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform duration-200">
              <i className="fa-solid fa-code"></i>
            </span>
            <span>
              საბა<span className="text-slate-900">.dev</span>
            </span>
          </Link>

          <nav aria-label="მთავარი ნავიგაცია" className="hidden lg:block">
            <ul className="flex items-center gap-1 text-sm font-semibold">
              {navigationLinks.map((link) => {
                const sectionId = link.href.replace('#', '');
                const isActive = !isAuthRoute && activeSection === sectionId;
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className={`px-3 py-2 rounded-xl transition inline-flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25'
                          : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50/70'
                      }`}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated && user ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition"
                  title="ანგარიშის გვერდი"
                >
                  <i className="fa-solid fa-shield-check text-emerald-600"></i>
                  <span className="max-w-[130px] truncate">{user.username || user.email}</span>
                </Link>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={logout}
                  icon="fa-solid fa-right-from-bracket"
                >
                  გასვლა
                </Button>
              </div>
            ) : (
              <Button
                variant={isAuthRoute ? 'secondary' : 'primary'}
                size="sm"
                onClick={() => navigate('/auth')}
                icon="fa-solid fa-right-to-bracket"
                className="hidden md:inline-flex"
              >
                შესვლა / რეგისტრაცია
              </Button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-700 hover:text-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="მობილური ნავიგაცია"
            className="lg:hidden border-t border-slate-100 py-3.5 animate-fade-in"
          >
            <ul className="flex flex-col gap-1.5 text-sm font-semibold">
              {navigationLinks.map((link) => {
                const sectionId = link.href.replace('#', '');
                const isActive = !isAuthRoute && activeSection === sectionId;
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl transition ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25'
                          : 'text-slate-700 hover:text-blue-600 hover:bg-blue-50/70'
                      }`}
                    >
                      <span>{link.label}</span>
                      <i className="fa-solid fa-chevron-right text-xs opacity-70"></i>
                    </a>
                  </li>
                );
              })}

              <li className="pt-2 mt-1 border-t border-slate-100">
                {isAuthenticated && user ? (
                  <div className="flex items-center justify-between gap-2 px-2">
                    <Link
                      to="/auth"
                      onClick={closeMenu}
                      className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2.5 rounded-xl flex-1 truncate"
                    >
                      <i className="fa-solid fa-shield-check"></i>
                      <span className="truncate">{user.username || user.email}</span>
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        logout();
                        closeMenu();
                      }}
                      icon="fa-solid fa-right-from-bracket"
                    >
                      გასვლა
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      closeMenu();
                      navigate('/auth');
                    }}
                    icon="fa-solid fa-right-to-bracket"
                    className="w-full"
                  >
                    შესვლა / რეგისტრაცია
                  </Button>
                )}
              </li>
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
};
