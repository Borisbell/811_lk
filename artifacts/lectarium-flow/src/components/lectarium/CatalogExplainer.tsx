import { useEffect, useRef, useState } from 'react';
import { ImportedModal, ModalTitle } from './imported/ImportedModal';
import './catalog-explainer.css';

const assets = `${import.meta.env.BASE_URL}images/catalog-intro/`;
const videoSrc = `${import.meta.env.BASE_URL}video/exam-prep-demo-D04-A.mp4`;

export function CatalogExplainer({ variant = 1 }: { variant?: number }) {
  const [open, setOpen] = useState(false);
  const preview = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = preview.current;
    if (!video) return;
    const sync = () => {
      if (open || document.hidden) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [open, variant]);

  return <>
    <button type="button" className="lr-catalog-explainer" aria-haspopup="dialog"
      aria-label="Узнай как — посмотреть видео о подготовке" onClick={() => setOpen(true)}
      data-testid="button-catalog-play">
      {variant === 1 ? <img className="lr-catalog-explainer-poster" src={`${assets}placeholder.png`} alt="" decoding="async" />
        : <video ref={preview} className="lr-catalog-explainer-poster" src={videoSrc} autoPlay muted loop playsInline aria-hidden="true" tabIndex={-1} />}
      {variant !== 1 && <span className="lr-catalog-explainer-veil" aria-hidden="true" />}
      <span className="lr-catalog-explainer-action">
        <span className="lr-catalog-explainer-play" aria-hidden="true"><img src={`${assets}play.svg`} alt="" width={72} height={72} /></span>
        <span>Узнай как</span>
      </span>
    </button>
    <ImportedModal open={open} onClose={() => setOpen(false)} night wide
      contentClassName="lr-explainer-dialog" testId="dialog-course-explainer">
      <div className="lr-explainer-sr"><ModalTitle>Как устроена подготовка к экзаменам</ModalTitle></div>
      {open && <video className="lr-explainer-video" src={videoSrc}
        controls autoPlay playsInline preload="metadata" aria-label="Видео о подготовке к экзаменам"
        data-testid="video-course-explainer" />}
    </ImportedModal>
  </>;
}
