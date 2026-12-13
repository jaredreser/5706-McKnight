// A single player keeps the soundtrack continuous across rooms, years and games.
const tracks = [
  new URL('../assets/audio/5707-a.mp3', import.meta.url).href,
  new URL('../assets/audio/5706-b.mp3', import.meta.url).href,
];
const audio = document.querySelector('#soundtrack');
const buttons = [...document.querySelectorAll('[data-sound-toggle]')];
const failedTracks = new Set();
let enabled = true;
let trackIndex = 0;
let pageSuspended = false;

audio.volume = 0.55;

function updateButtons() {
  const state = enabled ? 'on' : 'off';
  const action = enabled ? 'Turn sound off' : 'Turn sound on';
  const unavailable = failedTracks.size === tracks.length && enabled;
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', `${unavailable ? 'Sound unavailable' : `Sound ${state}`}. ${action}`);
    button.title = unavailable
      ? 'Music could not load. Turn sound off and on to retry.' : action;
    button.querySelector('[data-sound-label]').textContent =
      unavailable ? 'Sound unavailable' : `Sound ${state}`;
  }
}

function tryPlay() {
  if (!enabled || document.hidden || pageSuspended || !audio.paused || failedTracks.size === tracks.length) return;
  // Autoplay may wait for a real tap or keypress. A rejected play never blocks
  // the walkthrough, and later gestures can retry the same media element.
  const playing = audio.play();
  playing?.catch(() => {});
}

function loadTrack(index) {
  trackIndex = index;
  audio.src = tracks[trackIndex];
  audio.dataset.track = String(trackIndex + 1);
  audio.load();
}

function nextTrack() {
  for (let offset = 1; offset <= tracks.length; offset += 1) {
    const next = (trackIndex + offset) % tracks.length;
    if (!failedTracks.has(next)) {
      loadTrack(next);
      tryPlay();
      return;
    }
  }
}

function toggleSound() {
  enabled = !enabled;
  // Mute synchronously as well as pausing, including a pending play request.
  audio.muted = !enabled;
  if (enabled) {
    const reload = failedTracks.size === tracks.length || audio.error;
    failedTracks.clear();
    if (reload) loadTrack(trackIndex);
    tryPlay();
  } else {
    audio.pause();
  }
  updateButtons();
}

for (const button of buttons) button.addEventListener('click', toggleSound);

function onInteraction(event) {
  // Pressing Off must never briefly start music before the click turns it off.
  if (event.target?.closest?.('[data-sound-toggle]') || event.repeat) return;
  tryPlay();
}

// Touch release/click are included because mobile browsers may reject the
// initial touch/pointer-down attempt. Keep retries available after interruptions.
for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
  document.addEventListener(type, onInteraction, {capture: true, passive: true});
}
audio.addEventListener('ended', nextTrack);
audio.addEventListener('playing', () => {
  if (!enabled || document.hidden || pageSuspended) audio.pause();
});
audio.addEventListener('error', () => {
  failedTracks.add(trackIndex);
  if (failedTracks.size < tracks.length) nextTrack();
  updateButtons();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) audio.pause();
  else tryPlay();
});
window.addEventListener('pagehide', () => {
  pageSuspended = true;
  audio.pause();
});
window.addEventListener('pageshow', () => {
  pageSuspended = false;
  tryPlay();
});

// Each fresh visit starts with sound enabled; Off lasts for the current visit.
updateButtons();
loadTrack(0);
tryPlay();
