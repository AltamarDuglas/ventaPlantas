'use client';

import { useSyncExternalStore, useState } from 'react';
import { chapters, checklist, getCareAdvice, moistureOptions, sources, symptomOptions } from './content';

const icons = { leaf: '❧', sun: '☼', drop: '◒', pot: '▱', scissors: '✂︎', search: '⌕' };
const moistureHints = { dry: 'Se desmorona', damp: 'Se pega al dedo', soaked: 'Tiene exceso de agua' };
const storageKey = 'romero-de-patio-first-week';
const subscribe = () => () => {};

function savedChecklist() {
  try { return localStorage.getItem(storageKey) ?? ''; } catch { return ''; }
}

function Checklist() {
  const saved = useSyncExternalStore(subscribe, savedChecklist, () => '');
  const [draft, setDraft] = useState(null);
  const checked = draft ?? saved.split(',').filter(id => checklist.some(item => item.id === id));

  function toggle(id) {
    const next = checked.includes(id) ? checked.filter(item => item !== id) : [...checked, id];
    setDraft(next);
    try { localStorage.setItem(storageKey, next.join(',')); } catch {}
  }

  return (
    <section className="guide-card guide-checklist" aria-labelledby="checklist-title">
      <h3 id="checklist-title">Mi primera semana</h3>
      <p>Marca lo que ya hiciste. Tu avance queda guardado en este navegador.</p>
      <div className="guide-progress">
        <progress value={checked.length} max={checklist.length} aria-label="Tareas completadas" />
        <span aria-live="polite">{checked.length} de {checklist.length}</span>
      </div>
      {checklist.map(({ id, label }) => (
        <label className="guide-check" key={id}>
          <input type="checkbox" checked={checked.includes(id)} onChange={() => toggle(id)} />
          <span>{label}</span>
        </label>
      ))}
    </section>
  );
}

function QuickCheck({ openChapter }) {
  const [moisture, setMoisture] = useState('');
  const [symptom, setSymptom] = useState('');
  const advice = getCareAdvice(moisture, symptom);

  return (
    <section className="guide-card guide-diagnosis" id="manual-riego" aria-labelledby="diagnosis-title">
      <h3 id="diagnosis-title">¿Lo riego hoy?</h3>
      <p>Introduce el dedo <strong>2 a 3 cm en la tierra</strong> antes de decidir.</p>
      <fieldset>
        <legend>¿Cómo se siente la tierra?</legend>
        <div className="guide-options">
          {moistureOptions.map(([value, label]) => (
            <label className={`guide-moisture guide-moisture-${value}`} key={value}>
              <input type="radio" name="romero-moisture" value={value} checked={moisture === value} onChange={() => setMoisture(value)} />
              <span className="guide-soil" aria-hidden="true" />
              <span className="guide-moisture-label"><strong>{label}</strong><small>{moistureHints[value]}</small></span>
            </label>
          ))}
        </div>
      </fieldset>
      {advice && (
        <>
          <label className="guide-symptom">
            ¿Notas algún cambio en las hojas?
            <select value={symptom} onChange={event => setSymptom(event.target.value)}>
              <option value="">Elige si ves algo distinto</option>
              {symptomOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <div className="guide-result" role="status">
            <h4>{advice.title}</h4>
            <p>{advice.detail}</p>
            {advice.extra && <p>{advice.extra}</p>}
            <button type="button" className="guide-link" onClick={() => openChapter(advice.chapter, true)}>
              Ver capítulo de {chapters.find(chapter => chapter.id === advice.chapter).label.toLowerCase()}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default function RomeroGuide() {
  const [selected, setSelected] = useState(0);
  const chapter = chapters[selected];

  function scrollToChapter() {
    const reading = document.getElementById('guide-reading');
    reading.focus({ preventScroll: true });
    reading.scrollIntoView({ block: 'start' });
  }

  function openChapter(id, focus = false) {
    const index = chapters.findIndex(item => item.id === id);
    setSelected(index);
    if (focus) requestAnimationFrame(scrollToChapter);
  }

  return (
    <div className="romero-guide">
      <header className="guide-cover">
        <div className="guide-cover-copy">
          <p className="eyebrow">Guía de cultivo en Montería</p>
          <h2 id="care-title">Tu primer <em>romero.</em></h2>
          <p>Encuentra su lugar en casa, aprende a regarlo y disfruta cortando tus primeras ramitas.</p>
          <div className="guide-cover-actions">
            <a className="guide-cover-button" href="#manual-riego">¿Lo riego hoy?</a>
            <a className="guide-link" href="#manual-capitulos">Ver capítulos</a>
          </div>
        </div>
        <figure className="guide-cover-photo">
          <img src="/romero-manual.webp" alt="Detalle de las ramas de un romero en maceta de barro" loading="lazy" width={1120} height={747} />
        </figure>
      </header>

      <div className="guide-tools">
        <QuickCheck openChapter={openChapter} />
        <Checklist />
      </div>

      <section className="guide-layout" id="manual-capitulos" aria-labelledby="guide-topics-title">
        <header className="guide-topics-heading">
          <h3 id="guide-topics-title">De la maceta a la cocina</h3>
          <p>Elige qué quieres aprender.</p>
        </header>
        <div className="guide-chapters" role="group" aria-label="Capítulos del manual">
          {chapters.map(({ id, label, icon }, index) => (
            <button key={id} type="button" aria-pressed={selected === index} aria-controls="guide-reading" onClick={() => openChapter(id, true)}>
              <span className="guide-topic-icon" aria-hidden="true">{icons[icon]}</span><span>{label}</span>
            </button>
          ))}
        </div>
        <article className="guide-card guide-reading" id="guide-reading" aria-labelledby="guide-chapter-title" tabIndex={-1}>
          <p className="eyebrow">{chapter.label}</p>
          <h3 id="guide-chapter-title">{chapter.title}</h3>
          <p className="guide-intro">{chapter.intro}</p>
          <ol className="guide-steps">
            {chapter.steps.map(([title, text]) => (
              <li key={title}><h4>{title}</h4><p>{text}</p></li>
            ))}
          </ol>
          <aside className="guide-takeaway"><strong>Recuerda</strong><p>{chapter.takeaway}</p></aside>
          <div className="guide-reading-footer">
            <details className="guide-sources" key={chapter.id}>
              <summary>Fuentes del capítulo</summary>
              <ul>
                {chapter.sources.map(id => <li key={id}><a href={sources[id][1]}>{sources[id][0]}</a></li>)}
              </ul>
            </details>
            {selected < chapters.length - 1 && (
              <button type="button" className="guide-link" onClick={() => openChapter(chapters[selected + 1].id, true)}>
                Siguiente · {chapters[selected + 1].label}
              </button>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}
