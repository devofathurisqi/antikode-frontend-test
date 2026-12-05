export class StoreRequestError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = "StoreRequestError";
  }
}

export async function storeRequest<T>(action: string, body?: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/store/${action}`, {
      method: body ? "POST" : "GET",
      ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
      cache: "no-store",
    });
  } catch {
    throw new StoreRequestError("Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new StoreRequestError(data?.message || "The bakery could not complete your request. Please try again.", data?.code);
  }
  return data as T;
}

export function messageFor(error: unknown) {
  return error instanceof StoreRequestError ? error.message : "Something went wrong. Please try again.";
}
