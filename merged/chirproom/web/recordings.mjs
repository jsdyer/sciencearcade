// The lesson, graphs and listening challenge share the same underlying traces.
// Opening a graph reads its data. Audio resources are made only on Play.
import {audioSamples,interval,presets,signals} from './explore.mjs';

const files = new Map();
export function recording(name) {
  if (!files.has(name)) {
    const request = fetch(new URL('./data/' + name + '.json',import.meta.url), {credentials:'omit'})
      .then(response => {
        if (!response.ok) throw Error('Missing detector data');
        return response.json();
      });
    files.set(name,request);
    request.catch(() => files.delete(name));
  }
  return files.get(name);
}

export function detectorAudio(data,state,sampleRate) {
  const peak = Math.max(...data.traces.map(t=>Math.max(...t.trace.map(Math.abs))));
  return audioSamples(signals(data,state),state,interval(data,state.view),data.rate,sampleRate,.8/peak);
}

export async function lessonClip(view,speed,sampleRate) {
  if (!['merger','earlier'].includes(view)) throw Error('Unknown clip');
  const data = await recording('edition');
  return detectorAudio(data,{...presets[view],speed},sampleRate).samples;
}

// Delay the other graphs until directly linked, opened or scrolled into view.
export function whenVisible(id,show) {
  const panel = document.getElementById(id);
  let observer;
  function open() {
    observer?.disconnect();
    window.removeEventListener('hashchange',check);
    show();
  }
  function check() {
    if (location.hash === '#' + id) open();
  }
  if (location.hash === '#' + id || !('IntersectionObserver' in window)) return open();
  window.addEventListener('hashchange',check);
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) open();
  });
  observer.observe(panel);
}
