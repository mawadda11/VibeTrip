/**
 * Small wrapper around fetch() used by all external API services.
 * It throws an Error with a readable message when the request fails,
 * so pages only need a simple try/catch.
 */
export async function fetchJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error('Network error. Please check your internet connection.');
  }

  if (!response.ok) {
    if (response.status === 400) throw new Error('The request was invalid. Please check your search.');
    if (response.status === 401) throw new Error('The API key is missing or invalid.');
    if (response.status === 404) throw new Error('No results were found.');
    if (response.status === 429) throw new Error('Too many requests. Please try again later.');
    throw new Error(`Request failed (status ${response.status}).`);
  }

  return response.json();
}
