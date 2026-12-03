import React from 'react';
import WingedEmblem from './WingedEmblem';
import { askWhatsAppUrl } from '../utils/whatsapp';

const HeroSection = ({ language, onViewCatalog }) => {
  const he = language === 'he';

  return (
    <header className="hero" id="home">
      <div className="hero-arch beam" style={{ '--d': '3s' }}>
      <WingedEmblem
        label={
          he
            ? 'הסמל של Art of Raziel: מגן דוד במדליון זהב עם כנפיים'
            : 'Art of Raziel emblem: a Star of David in a gold medallion with wings'
        }
      />
      <p className="hero-wordmark">ART OF RAZIEL</p>
      <h1>
        {he ? (
          <>
            אמנות קודש <span className="hero-keep">בעבודת יד</span>
          </>
        ) : (
          'Sacred art, made by hand'
        )}
      </h1>
      <div className="ornament-rule" aria-hidden="true"><span /></div>
      <p className="hero-sub">
        {he
          ? 'מזוזות, קמעות וחותמות שנכתבים בטהרה, ומגיעים אליכם ישירות מהאמן רזיאל.'
          : 'Mezuzahs, amulets, and seals written in purity, sent to you directly from the artist Raziel.'}
      </p>
      <div className="hero-actions">
        <button type="button" className="pill pill-fill" onClick={onViewCatalog}>
          {he ? 'לצפייה בקטלוג' : 'View the catalog'}
        </button>
        <a className="pill pill-outline" href={askWhatsAppUrl(language)} target="_blank" rel="noopener noreferrer">
          {he ? 'שאלה או פגישה בוואטסאפ' : 'A question or a meeting on WhatsApp'}
        </a>
      </div>
      </div>
    </header>
  );
};

export default React.memo(HeroSection);
