// Creating a context from a button handler keeps playback under visitor control.
let output;
export async function speaker() {
  output ??= new AudioContext();
  await output.resume();
  return output;
}

export function makeSource(context,channels) {
  const buffer=context.createBuffer(channels.length,channels[0].length,context.sampleRate);
  channels.forEach((values,i)=>buffer.copyToChannel(values,i));
  const source=context.createBufferSource();
  source.buffer=buffer;
  source.connect(context.destination);
  return source;
}

export function silenceOnLeave(stop) {
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden)stop(); });
}
