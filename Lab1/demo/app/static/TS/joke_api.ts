// API Card
// API Name: Joke API
// Base URL: https://v2.jokeapi.dev/joke/
// Endpoint used: https://v2.jokeapi.dev/joke/Any
// HTTP method: GET
// Status code seen: 200
// Fields used: category, type, delivery, setup

interface Joke {
    error: boolean,
    category: string,
    type: "single" | "twopart",
    setup: string,
    delivery: string,
    joke: string,
    flags: Object
    id: number,
    safe: boolean,
    lang: string
}

interface JokeResponse {
    error: boolean,
    jokes: Joke[] | null,
    amount: number
}

// Generic helper - works with any type T
async function getJSON<T>(url: string): Promise<T> {
    // Create an AbortController for the request timeout
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000); // 5000 ms
    try {
        const response = await fetch(url, { signal: controller.signal });
        // fetch() does NOT reject on 404/500 - wemust check ok!
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return await response.json() as T;
    } finally {
        clearTimeout(timer);
    }
}

const statusEl = document.getElementById("status") as HTMLParagraphElement;
const resultsEl = document.getElementById("results") as HTMLDivElement;

// Display the current status message (Loading / Loaded / No results / Error)
function setStatus(text: string): void {
    statusEl.textContent = text;
}

// Create a DOM card for one result item
// IMPORTANT: use createElement + textContent, NOT innerHTML with API data
function createCard(item: Joke): HTMLElement { //replace ... with your type
    const card = document.createElement("div");
    card.className = "card";
    const category = document.createElement("small");
    category.textContent = `Category: ${item.category}`;
    card.appendChild(category);

    if (item.type === "twopart") {
        const setup = document.createElement("h3");
        setup.textContent = item.setup; // the main field of the item
        const delivery = document.createElement("p");
        delivery.textContent = item.delivery; // a secondary field
        card.appendChild(setup);
        card.appendChild(delivery);
    }
    else {
        const singleJoke = document.createElement("h3");
        singleJoke.textContent = item.joke;
        card.appendChild(singleJoke);
    }
    return card;
}

// Render an array of items into the results area
function render(items: Joke[]): void { // replace ... with your type
    resultsEl.innerHTML = ""; // OK: clearing our own container
    if (items.length === 0) {
        setStatus("No results found.");
        return;
    }

    items.forEach(item => resultsEl.appendChild(createCard(item)));
    setStatus(`Loaded ${items.length} result(s).`);
}

const searchForm = document.getElementById("searchForm") as HTMLFormElement;
const queryInput = document.getElementById("queryInput") as HTMLInputElement;
const amountInput = document.getElementById("amountInput") as HTMLInputElement;
const searchBtn = document.getElementById("searchBtn") as HTMLButtonElement;

// Build the request URL with the search parameter
function buildURL(query: string, amount: number): string {
    const BASE_URL = "https://v2.jokeapi.dev/joke"; // base URL of your chosen API
    return `${BASE_URL}/${encodeURIComponent(query)}?amount=${amount}&safe-mode`;
}

async function search(): Promise<void> {
    const query = queryInput.value.trim();
    const amount = Math.min(10, Math.max(1, Number(amountInput.value) || 1));
    if (!query) {
        setStatus("Please enter a search term.");
        return;
    }

    // Disable the button while the request is in progress
    searchBtn.disabled = true;
    setStatus("Loading...");
    resultsEl.innerHTML = "";
    try {
        const data = await getJSON<JokeResponse>(buildURL(query, amount));
        const items: Joke[] = data.error || !data.jokes? [] : data.jokes; // extract the array from the response
        render(items);
        // Save the last search term (Step 8)
        localStorage.setItem("lastQuery", query);
        localStorage.setItem("lastAmount", String(amount));
    } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setStatus(`Load failed: ${msg}`);
    } finally {
        searchBtn.disabled = false; // re-enable the button
    }
}

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    search();
});

window.addEventListener("DOMContentLoaded", () => {
    const lastQuery = localStorage.getItem("lastQuery");
    const lastAmount = localStorage.getItem("lastAmount")
    if (lastAmount) {
        amountInput.value = lastAmount;
    }
    if (lastQuery) {
        queryInput.value = lastQuery;
        search();
    }
});