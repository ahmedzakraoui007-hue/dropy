export const IMAGE_PATIENCE = 1200;
export const IMAGE_ATTEMPTS = 3;

const slowHosts = new Set<string>();

const hostOf = (url: string) => {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
};

export const markSlow = (url: string) => {
  const host = hostOf(url);
  if (host) slowHosts.add(host);
};

export const isSlow = (url: string) => slowHosts.has(hostOf(url));

type Load = (url: string, done: (ok: boolean) => void) => () => void;

const loadImage: Load = (url, done) => {
  const image = new Image();
  image.referrerPolicy = "no-referrer";
  image.onload = () => done(true);
  image.onerror = () => done(false);
  image.src = url;
  return () => {
    image.onload = null;
    image.onerror = null;
  };
};

export function raceImages(list: string[], from: number, onReady: (index: number) => void, load: Load = loadImage) {
  const last = Math.min(list.length - 1, from + IMAGE_ATTEMPTS);
  const stops: (() => void)[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let tried = from;
  let over = false;
  const stop = () => {
    over = true;
    clearTimeout(timer);
    stops.forEach((cancel) => cancel());
  };
  const next = () => {
    clearTimeout(timer);
    if (over || tried >= last) return;
    const index = ++tried;
    timer = setTimeout(next, IMAGE_PATIENCE);
    stops.push(load(list[index], (ok) => {
      if (over) return;
      if (ok) {
        stop();
        markSlow(list[from]);
        onReady(index);
      } else if (index === tried) next();
    }));
  };
  timer = setTimeout(next, isSlow(list[from]) ? 0 : IMAGE_PATIENCE);
  return stop;
}
