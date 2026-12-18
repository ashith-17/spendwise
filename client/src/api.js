// Thin fetch wrapper: throws an Error with the server's message on failure.
async function request(path, options) {
  let res;
  try {
    res = await fetch(`/api${path}`, { headers: { "Content-Type": "application/json" }, ...options });
  } catch {
    throw new Error("Cannot reach the server. Check that the API is running.");
  }
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "Request failed");
  return body;
}

export const CATEGORIES = ["Food", "Transport", "Rent", "Bills", "Shopping", "Health", "Other"];
export const api = {
  list: (category) => request(`/expenses${category ? `?category=${encodeURIComponent(category)}` : ""}`),
  summary: () => request("/expenses/summary"),
  create: (data) => request("/expenses", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/expenses/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id) => request(`/expenses/${id}`, { method: "DELETE" }),
};
