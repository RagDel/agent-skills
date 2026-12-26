// Owner: O. The shared look of this diorama. EMPTY ON PURPOSE: write it from the image before the builders start.
// Put here: PAL (colours measured in the image), the shared material that every solid object uses (light, line work, brush or surface character, rim, haze), and GLSL helpers.
// Colours are plain sRGB numbers all the way to the screen (no colour management, no tone mapping): what you write is what you see. Values above 1 glow when LOOK.glow is on.
/** One set of uniforms shared by every material. Change .value, never replace the object. */
export const U = { uTime: { value: 0 } };
