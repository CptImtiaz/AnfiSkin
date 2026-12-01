// Starts downloading the animation code as soon as the app script runs, in parallel with
// the first render, instead of waiting until the page has been drawn.
const motion = import('./motion');
export const loadMotion = () => motion;
