/* Perspective heights are measured from the current walking surface in metres.
 * They change the viewer, never the scale of the house or its belongings.
 */
export const perspectiveRoles = Object.freeze(['baby', 'child', 'parent']);

function makeProfile(year, role, eyeHeight, label, heightLabel, heightDescription, walkSpeed) {
  const isCrawling = role === 'baby';
  const isVisitor = year === 2026;
  return Object.freeze({
    role,
    year,
    originYear: isVisitor ? 1987 : year,
    isVisitor,
    eyeHeight,
    bodyHeight: eyeHeight + .10,
    radius: .22,
    walkSpeed,
    boostMultiplier: isCrawling ? 1 : 2,
    turnSpeed: 1.85,
    label,
    heightLabel,
    heightDescription,
    description: label,
    isCrawling,
    canDriveCars: role === 'parent',
    canRideCycles: role === 'baby' || role === 'child',
    canPlay: role === 'baby' || role === 'child',
  });
}

// Each viewpoint keeps its requested height in every era. The year selects
// the remembered surroundings, independently of the visitor's viewpoint.
const profiles = Object.freeze(Object.fromEntries([1981, 1987, 2026].map(year => [
  year, Object.freeze({
    baby: makeProfile(year, 'baby', .3048, 'Baby', '12″', '12 inches', .35),
    child: makeProfile(year, 'child', 1.016, 'Child', '40″', '40 inches', 1.25),
    parent: makeProfile(year, 'parent', 1.397, 'Parent', '55″', '55 inches', 1.75),
  }),
])));

export function getPerspectiveProfile(year = 1987, role = 'parent') {
  const viewYear = Number(year);
  if (!Object.hasOwn(profiles, viewYear) || !perspectiveRoles.includes(role)) {
    throw new RangeError(`Unknown walking perspective: ${year}, ${role}`);
  }
  return profiles[viewYear][role];
}

// Keep the established lens and a default height for older walking callers.
export const walkView = Object.freeze({
  eyeHeight: getPerspectiveProfile().eyeHeight,
  orbitFov: 47,
  preferredVerticalFov: 60,
  minimumHorizontalFov: 58,
  maximumHorizontalFov: 96,
  maximumVerticalFov: 82,
});

export function walkingFov(aspect) {
  const ratio = Number.isFinite(aspect) && aspect > 0 ? aspect : 16 / 9;
  const radians = Math.PI / 180;
  const horizontal = 2 * Math.atan(Math.tan(walkView.preferredVerticalFov * radians / 2) * ratio) / radians;
  const target = Math.min(walkView.maximumHorizontalFov, Math.max(walkView.minimumHorizontalFov, horizontal));
  return Math.min(walkView.maximumVerticalFov, 2 * Math.atan(Math.tan(target * radians / 2) / ratio) / radians);
}
