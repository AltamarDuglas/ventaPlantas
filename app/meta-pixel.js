'use client';

import Script from 'next/script';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const key = 'romero-meta-measurement';
const subscribe = () => () => {};

function savedChoice() {
  try { return localStorage.getItem(key); } catch { return null; }
}

export default function MetaPixel({ id, purchase = null }) {
  const saved = useSyncExternalStore(subscribe, savedChoice, () => null);
  const [choice, setChoice] = useState(null);
  const [ready, setReady] = useState(false);
  const tracked = useRef(null);
  const current = choice ?? saved;

  function choose(value) {
    try { localStorage.setItem(key, value); } catch {}
    if (value === 'off') window.fbq?.('consent', 'revoke');
    if (value === 'on') window.fbq?.('consent', 'grant');
    setChoice(value);
  }

  useEffect(() => {
    if (!purchase || purchase.expiresAt <= Date.now() || !ready || current !== 'on' || !window.fbq || tracked.current === purchase.id) return;
    const marker = `romero-meta-purchase:${purchase.id}`;
    try { if (localStorage.getItem(marker)) return; } catch {}
    window.fbq('trackSingle', id, 'Purchase', { value: purchase.amount, currency: 'COP' }, { eventID: purchase.id });
    tracked.current = purchase.id;
    try { localStorage.setItem(marker, '1'); } catch {}
  }, [current, id, purchase, ready]);

  return (
    <>
      <div className="wrap measurement" id="preferencias-medicion">
        <button type="button" aria-pressed={current === 'on'} onClick={() => choose(current === 'on' ? 'off' : 'on')}>
          Medición con Meta <span>{current === 'on' ? 'activada' : 'desactivada'}</span>
        </button>
      </div>
      {current === 'on' && <Script id="romero-meta-pixel" strategy="afterInteractive" onReady={() => setReady(true)}>
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
        n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
        (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('set', 'autoConfig', false, ${JSON.stringify(id)});
        fbq('init', ${JSON.stringify(id)});
        fbq('track', 'PageView');`}
      </Script>}
    </>
  );
}
