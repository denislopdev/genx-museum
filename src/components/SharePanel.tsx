import { useEffect, useRef, useState } from 'react';
import { toBlob } from 'html-to-image';
import type { Exhibit, ShareCaptionId, ShareSize, ShareStyle } from '../types/exhibit';
import { SHARE_CAPTIONS, SITE_TITLE, SITE_URL } from '../data/captions';
import { assetUrl } from '../lib/filters';
import {
  attributionLine,
  copyText,
  downloadBlob,
  exhibitShareUrl,
  facebookShareUrl,
  nativeShare,
  resolveCaption,
  shareText,
  sizePixels,
  styleTheme,
  telegramShareUrl,
  whatsappShareUrl,
} from '../lib/share';
import './SharePanel.css';

type Props = {
  exhibit: Exhibit;
  open: boolean;
  onClose: () => void;
  initialCaption?: ShareCaptionId;
};

export function SharePanel({ exhibit, open, onClose, initialCaption = 'i-had-one' }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [captionId, setCaptionId] = useState<ShareCaptionId>(initialCaption);
  const [customCaption, setCustomCaption] = useState('');
  const [style, setStyle] = useState<ShareStyle>('vintage');
  const [size, setSize] = useState<ShareSize>('1080x1080');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [prepared, setPrepared] = useState<File | null>(null);
  const theme = styleTheme(style);
  const dims = sizePixels(size);
  const caption = resolveCaption(captionId, customCaption);
  const url = exhibitShareUrl(exhibit.slug);
  const text = shareText(exhibit, caption);
  const canShareCards = exhibit.sharingPermissions.allowShareCards;

  useEffect(() => {
    if (open) {
      setCaptionId(initialCaption);
      setPrepared(null);
      setStatus('');
    }
  }, [open, initialCaption, exhibit.id]);

  async function renderPng(): Promise<Blob | null> {
    if (!cardRef.current || !canShareCards) return null;
    setBusy(true);
    try {
      const blob = await toBlob(cardRef.current, {
        width: dims.w,
        height: dims.h,
        pixelRatio: 1,
        cacheBust: true,
        style: {
          transform: 'none',
          width: `${dims.w}px`,
          height: `${dims.h}px`,
        },
      });
      return blob;
    } catch (err) {
      setStatus('Could not generate image. Try Download after images load.');
      console.error(err);
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function prepareEarly() {
    const blob = await renderPng();
    if (!blob) return null;
    const file = new File([blob], `${exhibit.slug}-${size}.png`, { type: 'image/png' });
    setPrepared(file);
    return file;
  }

  async function onDownload() {
    const file = prepared || (await prepareEarly());
    if (!file) return;
    downloadBlob(file, file.name);
    setStatus('PNG downloaded. Attribution stays on the card.');
  }

  async function onNativeShare() {
    // Prepare before share to preserve user activation where possible
    const file = prepared || (await prepareEarly());
    const result = await nativeShare({
      title: `${exhibit.name} — ${SITE_TITLE}`,
      text,
      url,
      files: file ? [file] : undefined,
    });
    if (result === 'unsupported') {
      setStatus('Native share unavailable — use Download PNG and Copy Caption.');
    } else if (result === 'shared') {
      setStatus('Shared.');
    }
  }

  if (!open) return null;

  return (
    <div className="share-overlay" role="dialog" aria-modal="true" aria-label="Share exhibit">
      <div className="share-panel panel">
        <div className="share-panel__head">
          <h2>Share</h2>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {!canShareCards ? (
          <p className="share-panel__warn">
            This image&apos;s license does not allow share-card derivatives. You can still copy the
            link and caption.
          </p>
        ) : null}

        <div className="share-panel__grid">
          <div className="share-preview-wrap">
            <div
              ref={cardRef}
              className="share-card"
              style={{
                width: dims.w,
                height: dims.h,
                background: theme.bg,
                color: theme.text,
                borderColor: theme.frame,
              }}
            >
              <div className="share-card__caption" style={{ color: theme.accent }}>
                {caption}
              </div>
              <div className="share-card__photo">
                <img src={assetUrl(exhibit.imagePath)} alt="" crossOrigin="anonymous" />
              </div>
              <div className="share-card__name">{exhibit.name}</div>
              <div className="share-card__brand" style={{ color: theme.muted }}>
                {SITE_TITLE}
                <span>{SITE_URL.replace(/https?:\/\//, '')}</span>
              </div>
              <div className="share-card__attr" style={{ color: theme.muted }}>
                {attributionLine(exhibit)}
              </div>
            </div>
          </div>

          <div className="share-controls">
            <fieldset>
              <legend>Caption</legend>
              <div className="share-options">
                {SHARE_CAPTIONS.map((c) => (
                  <label key={c.id} className="share-option">
                    <input
                      type="radio"
                      name="caption"
                      checked={captionId === c.id}
                      onChange={() => setCaptionId(c.id)}
                    />
                    {c.label}
                  </label>
                ))}
              </div>
              {captionId === 'custom' ? (
                <input
                  className="field"
                  value={customCaption}
                  maxLength={80}
                  placeholder="Your caption"
                  onChange={(e) => setCustomCaption(e.target.value)}
                />
              ) : null}
            </fieldset>

            <fieldset>
              <legend>Style</legend>
              <div className="share-options">
                {(
                  [
                    ['vintage', 'Vintage'],
                    ['retro-neon', 'Retro Neon'],
                    ['classic-museum', 'Classic Museum'],
                  ] as const
                ).map(([id, label]) => (
                  <label key={id} className="share-option">
                    <input
                      type="radio"
                      name="style"
                      checked={style === id}
                      onChange={() => {
                        setStyle(id);
                        setPrepared(null);
                      }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>Size</legend>
              <div className="share-options">
                {(
                  [
                    ['1080x1080', '1080×1080'],
                    ['1080x1920', '1080×1920'],
                    ['1200x630', '1200×630'],
                  ] as const
                ).map(([id, label]) => (
                  <label key={id} className="share-option">
                    <input
                      type="radio"
                      name="size"
                      checked={size === id}
                      onChange={() => {
                        setSize(id);
                        setPrepared(null);
                      }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="share-actions">
              {canShareCards ? (
                <>
                  <button type="button" className="btn btn-primary" disabled={busy} onClick={onDownload}>
                    Download PNG
                  </button>
                  <button type="button" className="btn" disabled={busy} onClick={onNativeShare}>
                    Native Share
                  </button>
                  <button type="button" className="btn" disabled={busy} onClick={() => prepareEarly()}>
                    Prepare image
                  </button>
                </>
              ) : null}
              <button
                type="button"
                className="btn"
                onClick={async () => setStatus((await copyText(url)) ? 'Link copied' : 'Copy failed')}
              >
                Copy Link
              </button>
              <button
                type="button"
                className="btn"
                onClick={async () =>
                  setStatus((await copyText(text)) ? 'Caption copied' : 'Copy failed')
                }
              >
                Copy Caption
              </button>
              <a className="btn" href={facebookShareUrl(url)} target="_blank" rel="noreferrer">
                Facebook
              </a>
              <a className="btn" href={whatsappShareUrl(text)} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
              <a className="btn" href={telegramShareUrl(url, caption)} target="_blank" rel="noreferrer">
                Telegram
              </a>
            </div>
            <p className="share-note">
              Social apps open with a link or caption. Instagram and Facebook do not auto-publish
              images from the browser — download the PNG to post manually.
            </p>
            {status ? <p className="share-status" role="status">{status}</p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
