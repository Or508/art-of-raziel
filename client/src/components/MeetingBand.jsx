import React from 'react';
import { askWhatsAppUrl } from '../utils/whatsapp';

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 16.5l-1.5 4 4.2-1.6A8.5 8.5 0 1 0 5 16.5z" />
  </svg>
);

const MeetingBand = ({ language }) => {
  const he = language === 'he';

  return (
    <section className="meeting-band">
      <div className="meeting-box">
        <h2>{he ? 'שאלה, או פגישה מראש' : 'A question, or a meeting ahead of time'}</h2>
        <p>
          {he
            ? 'כל שאלה מגיעה ישירות לרזיאל בוואטסאפ. אפשר גם לתאם שם פגישה מראש.'
            : 'Every question goes straight to Raziel on WhatsApp. A meeting can be arranged there ahead of time.'}
        </p>
        <div className="meeting-actions">
          <a className="pill pill-fill" href={askWhatsAppUrl(language)} target="_blank" rel="noopener noreferrer">
            <ChatIcon />
            {he ? 'וואטסאפ לרזיאל' : 'WhatsApp Raziel'}
          </a>
        </div>
      </div>
    </section>
  );
};

export default React.memo(MeetingBand);
