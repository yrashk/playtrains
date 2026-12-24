/** Starts a helper that works beside the game. tools/stamp.py writes the fingerprint of all helper files into index.html. */
export const helper = (file, options) => new Worker(new URL(`./${file}.js${document.documentElement.dataset.helpers ?? ''}`, import.meta.url), options);
