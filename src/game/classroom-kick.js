// The two classroom games share the room and controls, not their win conditions.
export const KICK_RANGE = 2.45;
export const KICK_CONTACT_MS = 330;
export const KICK_END_MS = 1040;

const ease = value => {
 const t = Math.max(0, Math.min(1, value));
 return t * t * (3 - 2 * t);
};

export function withinKickRange(songi, professor) {
 return Math.hypot(songi.x - professor.x, songi.z - professor.z) <= KICK_RANGE;
}

export function kickPose(ms) {
 // Brief wind-up, a quick tap, then a longer hold so the reaction reads.
 const windup = ease(ms / 245);
 const tap = ease((ms - 245) / (KICK_CONTACT_MS - 245));
 const settle = ease((ms - 410) / 450);
 const recoil = ms < KICK_CONTACT_MS ? 0 :
  ease((ms - KICK_CONTACT_MS) / 105) * (1 - ease((ms - 490) / 405));
 return {
  leg: (.44 * windup - 1.63 * tap) * (1 - settle),
  arms: (.40 * windup + .22 * tap) * (1 - settle),
  lunge: .32 * tap * (1 - settle),
  recoil
 };
}
