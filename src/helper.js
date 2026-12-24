/** Starts a helper that works beside the game. tools/stamp.py writes the fingerprint of all helper files into index.html. */
export const helperUrl = file => new URL(`./${file}.js${document.documentElement.dataset.helpers ?? ''}`, import.meta.url);
export const helper = (file, options) => new Worker(helperUrl(file), options);
