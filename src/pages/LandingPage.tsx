import React from 'react';
import { useAuthStore } from '../store/authStore';
import { useTranslation } from '../i18n';
import {
  FiCpu, FiDownload, FiGrid,
  FiCheck, FiArrowLeft,
} from 'react-icons/fi';
import { LuMousePointerClick } from 'react-icons/lu';

export const LandingPage: React.FC = () => {
  const t = useTranslation();
  const { setView } = useAuthStore();

  return (
    <div className="min-h-screen text-white overflow-y-auto" dir="rtl" style={{ backgroundColor: 'var(--color-base)' }}>
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-lg font-bold">
            R
          </div>
          <span className="text-xl font-bold">{t.appName}</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#features" className="nav-link text-base">
            {t.landing.features}
          </a>
          <a href="#pricing" className="nav-link text-base">
            {t.landing.pricing}
          </a>
          <button
            className="nav-link text-base"
            onClick={() => setView('login')}
          >
            {t.landing.login}
          </button>
          <button
            className="btn-accent text-white px-6 py-2.5 rounded-xl text-base font-semibold"
            onClick={() => setView('signup')}
          >
            {t.landing.getStarted}
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-8 py-24 text-center">
        <div className="inline-block px-4 py-1.5 rounded-full text-sm font-medium mb-8" style={{ backgroundColor: 'var(--color-accent-subtle)', color: 'var(--color-accent-hover)' }}>
          {t.appTagline}
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-8 bg-gradient-to-l from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          {t.landing.heroTitle}
        </h1>
        <p className="text-xl max-w-2xl mx-auto mb-12 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
          {t.landing.heroSubtitle}
        </p>
        <div className="flex items-center justify-center gap-4">
          <button
            className="btn-accent text-white px-10 py-4 rounded-xl text-lg font-bold transition-all hover:scale-105 shadow-lg"
            style={{ boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.25)' }}
            onClick={() => setView('signup')}
          >
            {t.landing.getStarted}
            <FiArrowLeft className="inline-block mr-2" />
          </button>
        </div>

        {/* Mock editor preview */}
        <div className="mt-20 rounded-2xl p-2 shadow-2xl" style={{ backgroundColor: 'var(--color-surface-1)', border: '1px solid var(--color-border-default)' }}>
          <div className="flex items-center gap-2 px-4 py-2" style={{ borderBottom: '1px solid var(--color-border-default)' }}>
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-sm mr-4" style={{ color: 'var(--color-text-tertiary)' }}>{t.appName}</span>
          </div>
          <div className="h-80 rounded-b-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-base)' }}>
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                <FiGrid size={32} className="text-blue-400" />
              </div>
              <p className="text-base" style={{ color: 'var(--color-text-tertiary)' }}>محرر مرئي متكامل بالسحب والإفلات</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-8 py-24">
        <h2 className="text-4xl font-bold text-center mb-4">{t.landing.features}</h2>
        <p className="text-lg text-center mb-16 max-w-xl mx-auto" style={{ color: 'var(--color-text-secondary)' }}>كل ما تحتاجه لبناء مواقع احترافية</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            { icon: <LuMousePointerClick size={28} />, title: t.landing.feature1Title, desc: t.landing.feature1Desc, color: 'blue' },
            { icon: <FiCpu size={28} />, title: t.landing.feature2Title, desc: t.landing.feature2Desc, color: 'purple' },
            { icon: <FiDownload size={28} />, title: t.landing.feature3Title, desc: t.landing.feature3Desc, color: 'green' },
            { icon: <FiGrid size={28} />, title: t.landing.feature4Title, desc: t.landing.feature4Desc, color: 'orange' },
          ].map((feature, i) => (
            <div
              key={i}
              className="surface-card rounded-2xl p-8 transition-all"
            >
              <div className={`w-14 h-14 rounded-xl bg-${feature.color}-500/20 flex items-center justify-center text-${feature.color}-400 mb-5`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-base leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-8 py-24">
        <h2 className="text-4xl font-bold text-center mb-4">{t.landing.pricingTitle}</h2>
        <p className="text-lg text-center mb-16" style={{ color: 'var(--color-text-secondary)' }}>{t.landing.pricingSubtitle}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Free */}
          <PricingCard
            name={t.landing.free}
            price={t.landing.freePrice}
            perMonth={t.landing.freePerMonth}
            features={t.landing.freeFeatures}
            buttonText={t.landing.choosePlan}
            onSelect={() => setView('signup')}
          />

          {/* Pro */}
          <PricingCard
            name={t.landing.pro}
            price={t.landing.proPrice}
            perMonth={t.landing.proPerMonth}
            features={t.landing.proFeatures}
            buttonText={t.landing.choosePlan}
            popular
            popularLabel={t.landing.proPopular}
            onSelect={() => setView('signup')}
          />

          {/* Enterprise */}
          <PricingCard
            name={t.landing.enterprise}
            price={t.landing.enterprisePrice}
            perMonth={t.landing.enterprisePerMonth}
            features={t.landing.enterpriseFeatures}
            buttonText={t.landing.contactUs}
            onSelect={() => setView('signup')}
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-base" style={{ borderTop: '1px solid var(--color-border-default)', color: 'var(--color-text-tertiary)' }}>
        {t.appName} &copy; {new Date().getFullYear()} — {t.landing.footer}
      </footer>
    </div>
  );
};

const PricingCard: React.FC<{
  name: string;
  price: string;
  perMonth: string;
  features: string[];
  buttonText: string;
  popular?: boolean;
  popularLabel?: string;
  onSelect: () => void;
}> = ({ name, price, perMonth, features, buttonText, popular, popularLabel, onSelect }) => (
  <div
    className={`relative rounded-2xl p-8 flex flex-col ${
      popular
        ? 'shadow-lg scale-105'
        : ''
    }`}
    style={{
      backgroundColor: 'var(--color-surface-1)',
      border: popular ? '1px solid var(--color-accent)' : '1px solid var(--color-border-default)',
      boxShadow: popular ? '0 10px 25px -5px rgba(99, 102, 241, 0.1)' : undefined,
    }}
  >
    {popular && popularLabel && (
      <div className="absolute -top-4 right-1/2 translate-x-1/2 text-white text-sm font-bold px-5 py-1.5 rounded-full" style={{ backgroundColor: 'var(--color-accent)' }}>
        {popularLabel}
      </div>
    )}
    <h3 className="text-2xl font-bold mb-2">{name}</h3>
    <div className="flex items-baseline gap-1 mb-6">
      <span className="text-5xl font-extrabold">{price}</span>
      <span className="text-base" style={{ color: 'var(--color-text-secondary)' }}>{perMonth}</span>
    </div>
    <ul className="space-y-3 mb-8 flex-1">
      {features.map((feature, i) => (
        <li key={i} className="flex items-center gap-3 text-base" style={{ color: 'var(--color-text-secondary)' }}>
          <FiCheck className="text-green-400 shrink-0" size={18} />
          {feature}
        </li>
      ))}
    </ul>
    <button
      className={`w-full py-3.5 rounded-xl text-base font-bold transition-colors ${
        popular
          ? 'btn-accent'
          : 'btn-surface'
      }`}
      style={!popular ? { color: 'var(--color-text-secondary)' } : undefined}
      onClick={onSelect}
    >
      {buttonText}
    </button>
  </div>
);
