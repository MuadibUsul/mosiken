// Interactive canvas stage hook (reserved for future product demonstrations).

const SCENES = {};

export function mountScenes(scope = document) {
  const made = [];
  for (const el of scope.querySelectorAll('[data-scene]')) {
    if (!SCENES[el.dataset.scene]) continue;
  }
  return made;
}

export const sceneInfo = (id) => SCENES[id];
