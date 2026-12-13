/* Perspective heights are measured from the current walking surface in metres.
 * They change the viewer, never the scale of the house or its belongings.
 */
export const perspectiveRoles = Object.freeze(['parent', 'child']);

function makeProfile(year, role, eyeHeight, label, heightLabel, heightDescription, walkSpeed) {
  const isCrawling = year === 1981 && role === 'child';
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
    description: `${isVisitor ? 'Visitor' : label} · ${heightLabel}`,
    isCrawling,
    canDriveCars: role === 'parent',
    canRideCycles: role === 'child',
    canPlay: role === 'child',
  });
}

const profiles = Object.freeze({
  1981: Object.freeze({
    parent: makeProfile(1981, 'parent', 1.6764, 'Mother', '5′6″', '5 feet 6 inches', 1.75),
    child: makeProfile(1981, 'child', .3048, 'Baby', '12″', '12 inches', .35),
  }),
  1987: Object.freeze({
    parent: makeProfile(1987, 'parent', 1.905, 'Father', '6′3″', '6 feet 3 inches', 1.75),
    child: makeProfile(1987, 'child', 1.143, 'Child', '45″', '45 inches', 1.25),
  }),
  // Time travel changes the surroundings, not the visitor's age or stature.
  2026: Object.freeze({
    parent: makeProfile(2026, 'parent', 1.905, 'Father', '6′3″', '6 feet 3 inches', 1.75),
    child: makeProfile(2026, 'child', 1.143, 'Child', '45″', '45 inches', 1.25),
  }),
});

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
