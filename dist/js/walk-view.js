/* Walking perspective is separate from the measured world scale.
 * The slightly lower eye and wider lens make a small furnished home readable,
 * including portrait phones, without resizing the architecture or belongings.
 */
export const walkView = Object.freeze({
  eyeHeight: 1.50,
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
