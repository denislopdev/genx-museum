import { Link } from 'react-router-dom';
import { AUTHOR, SITE_TITLE, SITE_URL } from '../data/captions';
import { BUY_ME_A_COFFEE_URL } from '../data/support';
import { copyText } from '../lib/share';
import { useState } from 'react';
import './Footer.css';

const BUY_ME_COFFEE_URL =
  (import.meta.env.VITE_BUY_ME_COFFEE_URL as string | undefined) || BUY_ME_A_COFFEE_URL;
const ANALYTICS_ID = import.meta.env.VITE_ANALYTICS_ID as string | undefined;

export function Footer() {
  const [copied, setCopied] = useState(false);

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p className="site-footer__brand">
          {SITE_TITLE}
          <span> · Created by {AUTHOR}</span>
        </p>
        <div className="site-footer__links">
          <Link to="/about">About</Link>
          <Link to="/credits">Credits & Licenses</Link>
          <Link to="/privacy">Privacy</Link>
          <a
            href="https://github.com/DenisLopDev/genx-museum"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <button
            type="button"
            className="btn btn-ghost footer-share"
            onClick={async () => {
              const ok = await copyText(`${SITE_TITLE} — ${SITE_URL}`);
              setCopied(ok);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? 'Link copied' : 'Share museum'}
          </button>
          {BUY_ME_COFFEE_URL ? (
            <a href={BUY_ME_COFFEE_URL} target="_blank" rel="noreferrer">
              Buy Me a Coffee
            </a>
          ) : null}
        </div>
        {ANALYTICS_ID ? (
          <p className="site-footer__note">Privacy-friendly analytics configured.</p>
        ) : null}
      </div>
    </footer>
  );
}
