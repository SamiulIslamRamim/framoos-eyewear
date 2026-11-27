/** ImageKit on-the-fly resize; other hosts pass through. */
export function img(url: string, w = 800) {
  if (!url) return "";
  return url.includes("ik.imagekit.io") ? `${url}${url.includes("?") ? "&" : "?"}tr=w-${w},q-80,f-auto` : url;
}