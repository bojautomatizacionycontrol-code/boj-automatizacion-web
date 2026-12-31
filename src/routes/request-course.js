export async function requestCourse(action, signal, data, product) {
  if (!["solidworks", "tia"].includes(product)) throw new Error("error");
  const request = data
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }
    : {};
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeout = setTimeout(abort, data ? 25000 : 15000);
  signal.addEventListener("abort", abort);
  try {
    const response = await fetch("/api/" + product + "?action=" + action, {
      ...request, signal: controller.signal, cache: "no-store", redirect: "error", referrerPolicy: "origin",
    });
    if (response.status === 409 && data?.expectedAmount !== undefined) throw new Error("price_changed");
    if (!response.ok) throw new Error(response.status === 429 ? "rate" : "error");
    return await response.json();
  } finally {
    signal.removeEventListener("abort", abort);
    clearTimeout(timeout);
  }
}
