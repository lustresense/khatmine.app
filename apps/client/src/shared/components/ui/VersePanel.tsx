import React from 'react';

export interface VersePanelProps {
  quote: string;
  source: string;
}

export const VersePanel: React.FC<VersePanelProps> = ({ quote, source }) => (
  <article className="app-verse-panel">
    <figure>
      <blockquote>
        <p>{quote}</p>
      </blockquote>
      <figcaption>{source}</figcaption>
    </figure>
    <div className="strip" aria-hidden="true">
      <span className="e1" />
      <span>Ramadan</span>
      <i className="dots" />
      <span>Ramadan</span>
      <span className="e2" />
    </div>
  </article>
);
