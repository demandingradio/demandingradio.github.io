// Carriage: what each camera sees. Three layers: the compartment and the train, things in your hands, the world outside.
export const L_ROOM = 0, L_HAND = 1, L_OUT = 2;
export function setLayer(o, l) { o.traverse((m) => m.layers.set(l)); }
