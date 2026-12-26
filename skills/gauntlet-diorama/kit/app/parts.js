// Owner: O. The parts of the diorama, in loading order. Each module exports create(ctx) -> { object, update(t, dt, ctx) }.
// The packer looks for lines of exactly this form. Add the parts of this scene above sound and page.
export const PARTS = [
  ['sound', () => import('./audio/index.js')],
  ['page', () => import('./page/page.js')],
];
