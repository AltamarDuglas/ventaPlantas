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
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const tracked = useRef(null);
  const current = choice ?? saved;

  function choose(value) {
    try { localStorage.setItem(key, value); } catch {}
    if (value === 'off') window.fbq?.('consent', 'revoke');
    setChoice(value);
    setPreferencesOpen(false);
  }

  useEffect(() => {
    const openFromLink = () => {
      if (window.location.hash === '#preferencias-medicion') setPreferencesOpen(true);
    };
    openFromLink();
    window.addEventListener('hashchange', openFromLink);
    return () => window.removeEventListener('hashchange', openFromLink);
  }, []);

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
      {preferencesOpen && current !== 'on' && (
        <section className="privacy-choice" id="preferencias-medicion" role="dialog" aria-modal="false" aria-labelledby="privacy-choice-title">
          <div className="privacy-choice-copy">
            <p className="eyebrow">Tu privacidad</p>
            <h2 id="privacy-choice-title">¿Nos permites medir las visitas?</h2>
            <p>Con tu permiso, Meta recibe información de navegación para medir y mejorar nuestros anuncios. Puedes seguir comprando aunque no aceptes.</p>
            <a href="/privacidad">Lee la política de privacidad</a>
          </div>
          <div className="privacy-choice-actions">
            <button className="privacy-choice-accept" type="button" onClick={() => choose('on')}>Permitir medición</button>
            <button type="button" onClick={() => choose('off')}>Solo necesarias</button>
          </div>
        </section>
      )}
      {current === 'on' && <Script id="romero-meta-pixel" strategy="afterInteractive" onReady={() => setReady(true)}>
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
        n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
        (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('consent', 'grant');
        fbq('set', 'autoConfig', false, ${JSON.stringify(id)});
        fbq('init', ${JSON.stringify(id)});
        fbq('track', 'PageView');`}
      </Script>}
      {preferencesOpen && current === 'on' && (
        <section className="privacy-choice" id="preferencias-medicion" role="dialog" aria-modal="false" aria-labelledby="privacy-choice-title">
          <div className="privacy-choice-copy">
            <p className="eyebrow">Tu privacidad</p>
            <h2 id="privacy-choice-title">Preferencias de medición</h2>
            <p>Actualmente permites la medición de visitas con Meta. Puedes cambiar tu elección cuando quieras.</p>
            <a href="/privacidad">Lee la política de privacidad</a>
          </div>
          <div className="privacy-choice-actions">
            <button type="button" onClick={() => setPreferencesOpen(false)}>Mantener permiso</button>
            <button className="privacy-choice-reject" type="button" onClick={() => choose('off')}>Retirar permiso</button>
          </div>
        </section>
      )}
      {!preferencesOpen && current === null && (
        <section className="privacy-choice" role="dialog" aria-modal="false" aria-labelledby="privacy-choice-title">
          <div className="privacy-choice-copy">
            <p className="eyebrow">Tu privacidad</p>
            <h2 id="privacy-choice-title">¿Nos permites medir las visitas?</h2>
            <p>Con tu permiso, Meta recibe información de navegación para medir y mejorar nuestros anuncios. Puedes seguir comprando aunque no aceptes.</p>
            <a href="/privacidad">Lee la política de privacidad</a>
          </div>
          <div className="privacy-choice-actions">
            <button className="privacy-choice-accept" type="button" onClick={() => choose('on')}>Permitir medición</button>
            <button type="button" onClick={() => choose('off')}>Solo necesarias</button>
          </div>
        </section>
      )}
    </>
  );
}
