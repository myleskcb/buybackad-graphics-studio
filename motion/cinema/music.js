// Separate from the generated catalogue of third-party tracks. Each version
// resolves on its own ending, with the final two beats left for decay.
export const ORIGINAL = { id:"after-hours", title:"After Hours · WeBuy.AD", kind:"Original score", bpm:90, beat:0 };
export const originalKey = duration => "cinema/after-hours-" + ([7,8,10,12].includes(+duration) ? duration : 8);
