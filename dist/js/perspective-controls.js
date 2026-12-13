import { getPerspectiveProfile, perspectiveRoles } from './walk-view.js';

/* Role changes are guarded before painting or notifying the walking controller.
 * Reading the year afresh keeps both buttons correct when the era changes.
 */
export function createPerspectiveControls({
  document,
  initialPerspective = 'parent',
  getYear = () => 1987,
  beforeChange = () => true,
  onChange = () => {},
  onActivate = () => {},
}) {
  let perspective = perspectiveRoles.includes(initialPerspective) ? initialPerspective : 'parent';
  const buttons = [...document.querySelectorAll('button[data-perspective]')];

  function getProfile() {
    return getPerspectiveProfile(getYear(), perspective);
  }

  function refresh() {
    const year = Number(getYear());
    document.body.dataset.perspective = perspective;
    for (const button of buttons) {
      const role = button.dataset.perspective;
      if (!perspectiveRoles.includes(role)) continue;
      const profile = getPerspectiveProfile(year, role);
      const selected = role === perspective;
      const roleLabel = role === 'parent' ? 'Parent' : 'Child';
      const posture = profile.isCrawling ? 'Baby crawling' : profile.isVisitor ? `${profile.label} visiting from ${profile.originYear}` : profile.label;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
      button.setAttribute('aria-label', `${roleLabel} view, ${posture}, ${profile.heightDescription} above the floor, ${year}`);
      const detail = document.querySelector(`#perspective-${role}-detail`);
      if (detail) detail.textContent = profile.description;
    }
    return getPerspectiveProfile(year, perspective);
  }

  function setPerspective(next, { notify = true } = {}) {
    if (!perspectiveRoles.includes(next)) return false;
    if (next === perspective) {
      refresh();
      return false;
    }
    const previous = perspective;
    if (beforeChange(next, previous) === false) {
      refresh();
      return false;
    }
    perspective = next;
    refresh();
    if (notify) onChange(perspective, previous);
    return true;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      setPerspective(button.dataset.perspective);
      onActivate(perspective, { accepted: perspective === button.dataset.perspective });
    });
  }
  refresh();

  return { getPerspective: () => perspective, getProfile, setPerspective, refresh };
}
