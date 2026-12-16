const key = (localStorage.sbKey ||= Array.from(
  crypto.getRandomValues(new Uint8Array(32)),
  (v) => v.toString(16).padStart(2, "0"),
).join(""));
const base = (import.meta.env.VITE_API_URL || "") + "/api";
function message(json: any, fallback: string) {
  if (typeof json?.detail === "string") return json.detail;
  if (Array.isArray(json?.detail)) return "Please check your inputs.";
  return fallback;
}
export async function api(
  path: string,
  data?: unknown,
  method = data ? "POST" : "GET",
) {
  let res: Response;
  try {
    res = await fetch(base + path, {
      method,
      headers: { "X-Session": key, "Content-Type": "application/json" },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
  } catch {
    throw Error("Server unreachable. Check that the backend is running.");
  }
  // Non-JSON bodies (proxy errors, crashed server) must not surface as a parser error.
  const json = await res.json().catch(() => null);
  if (!res.ok) throw Error(message(json, "Server error (" + res.status + "). Please retry."));
  if (json === null) throw Error("Unexpected server response.");
  return json;
}
export function upload(form: FormData, progress: (n: number) => void) {
  return new Promise<any>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", base + "/documents");
    xhr.setRequestHeader("X-Session", key);
    xhr.upload.onprogress = (e) =>
      e.lengthComputable && progress(Math.round((e.loaded / e.total) * 100));
    xhr.responseType = "json";
    xhr.onload = () =>
      xhr.status === 200
        ? resolve(xhr.response)
        : reject(Error(message(xhr.response, "Invalid document")));
    xhr.onerror = () => reject(Error("Server unreachable"));
    xhr.send(form);
  });
}
