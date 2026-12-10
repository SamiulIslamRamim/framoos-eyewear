const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
export function newOrderNo() {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return "OPX-" + Array.from(b, (x) => A[x % A.length]).join("");
}