'use client';

import { useSyncExternalStore, useState } from 'react';
import { chapters, checklist, getCareAdvice, moistureOptions, sources, symptomOptions } from './content';

const icons = { leaf: '❧', sun: '☀', drop: '◒', pot: '▱', scissors: '✂', search: '⌕' };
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
      <p>Marca cada tarea cuando la hagas. El avance se guarda en este navegador.</p>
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
  const advice = symptom && getCareAdvice(moisture, symptom);

  return (
    <section className="guide-card guide-diagnosis" aria-labelledby="diagnosis-title">
      <h3 id="diagnosis-title">¿Qué hago hoy?</h3>
      <p>Introduce el dedo unos dos a tres centímetros en la tierra y observa las hojas.</p>
      <fieldset>
        <legend>¿Cómo se siente la tierra?</legend>
        <div className="guide-options">
          {moistureOptions.map(([value, label]) => (
            <label key={value}><input type="radio" name="romero-moisture" value={value} checked={moisture === value} onChange={() => setMoisture(value)} /><span>{label}</span></label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>¿Qué ves en tu planta?</legend>
        <div className="guide-options">
          {symptomOptions.map(([value, label]) => (
            <label key={value}><input type="radio" name="romero-symptom" value={value} checked={symptom === value} onChange={() => setSymptom(value)} /><span>{label}</span></label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite">
        {advice && (
          <div className="guide-result">
            <h4>{advice.title}</h4>
            <p>{advice.detail}</p>
            {advice.extra && <p>{advice.extra}</p>}
            <button type="button" className="guide-link" onClick={() => openChapter(advice.chapter, true)}>
              Leer sobre {chapters.find(chapter => chapter.id === advice.chapter).label.toLowerCase()}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default function RomeroGuide() {
  const [selected, setSelected] = useState(0);
  const chapter = chapters[selected];

  function openChapter(id, focus = false) {
    const index = chapters.findIndex(item => item.id === id);
    setSelected(index);
    if (focus) {
      document.getElementById('guide-reading').focus({ preventScroll: true });
      document.getElementById('guide-reading').scrollIntoView({ block: 'start' });
    }
  }

  return (
    <div className="romero-guide">
      <div className="guide-layout">
        <div className="guide-chapters" role="group" aria-label="Capítulos del manual">
          {chapters.map(({ id, label, icon }, index) => (
            <button key={id} type="button" aria-pressed={selected === index} aria-controls="guide-reading" onClick={() => openChapter(id)}>
              <span aria-hidden="true">{icons[icon]}</span>{label}
            </button>
          ))}
        </div>
        <article className="guide-card guide-reading" id="guide-reading" aria-labelledby="guide-chapter-title" tabIndex={-1}>
          <h3 id="guide-chapter-title">{chapter.title}</h3>
          <p className="guide-intro">{chapter.intro}</p>

          <div className="guide-audio" key={chapter.id}>
            <p>Escucha el resumen en español</p>
            <audio controls preload="none" src={`/romero-audio/${chapter.id}.mp3`} aria-label={`Resumen de ${chapter.label}`}>
              Tu navegador no puede reproducir este audio.
            </audio>
            <details>
              <summary>Leer la transcripción</summary>
              <p>{chapter.narration}</p>
            </details>
          </div>

          <ol className="guide-steps">
            {chapter.steps.map(([title, text]) => (
              <li key={title}><h4>{title}</h4><p>{text}</p></li>
            ))}
          </ol>
          <p className="guide-takeaway">{chapter.takeaway}</p>
          <details className="guide-sources">
            <summary>Fuentes del capítulo</summary>
            <ul>
              {chapter.sources.map(id => <li key={id}><a href={sources[id][1]}>{sources[id][0]}</a></li>)}
            </ul>
          </details>
          {selected < chapters.length - 1 && (
            <button type="button" className="guide-link guide-next" onClick={() => openChapter(chapters[selected + 1].id, true)}>
              Siguiente · {chapters[selected + 1].label}
            </button>
          )}
        </article>
      </div>
      <div className="guide-tools">
        <QuickCheck openChapter={openChapter} />
        <Checklist />
      </div>
    </div>
  );
}
