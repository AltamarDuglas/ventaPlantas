'use client';

import Script from 'next/script';
import { useState, useSyncExternalStore } from 'react';

const key = 'romero-meta-measurement';
const subscribe = () => () => {};

export default function MetaPixel({ id }) {
  const saved = useSyncExternalStore(subscribe, () => localStorage.getItem(key), () => null);
  const [choice, setChoice] = useState(null);
  const current = choice ?? saved;

  function choose(value) {
    localStorage.setItem(key, value);
    if (value === 'off') window.fbq?.('consent', 'revoke');
    if (value === 'on') window.fbq?.('consent', 'grant');
    setChoice(value);
  }

  return (
    <>
      <div className="wrap measurement">
        <button type="button" aria-pressed={current === 'on'} onClick={() => choose(current === 'on' ? 'off' : 'on')}>
          Medición con Meta <span>{current === 'on' ? 'activada' : 'desactivada'}</span>
        </button>
      </div>
      {current === 'on' && <Script id="romero-meta-pixel" strategy="afterInteractive">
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
