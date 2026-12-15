const key = (localStorage.sbKey ||= Array.from(
  crypto.getRandomValues(new Uint8Array(32)),
  (v) => v.toString(16).padStart(2, "0"),
).join(""));
const base = (import.meta.env.VITE_API_URL || "") + "/api";
export async function api(
  path: string,
  data?: unknown,
  method = data ? "POST" : "GET",
) {
  const res = await fetch(base + path, {
    method,
    headers: { "X-Session": key, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok)
    throw Error(
      typeof json.detail === "string"
        ? json.detail
        : "Please check your inputs.",
    );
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
        : reject(
            Error(
              typeof xhr.response?.detail === "string"
                ? xhr.response.detail
                : "Invalid document",
            ),
          );
    xhr.onerror = () => reject(Error("Server unreachable"));
    xhr.send(form);
  });
}
