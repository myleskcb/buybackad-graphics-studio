// Shared by the mesh camera and the screen / lid compositor.
export const elevation = mac => mac ? .52 : .085;
export const turnSize = 1080;

// Let the two edges of the 17 Pro shelf converge to matching insets at
// the end of the dolly. Use the same target for wallpaper and logo masks.
export function shelfPose(frame) {
  const t = Math.max(0, Math.min(1, (frame - 112) / 79));
  const settle = 1 - (1 - t) ** 2.4;
  return {yaw: -34 * (1 - settle), pitch: 6 - 3 * settle};
}
