# Fetchify 🚀

Fetchify is a lightweight, minimalist HTTP client designed as a "Axios clone" but focused purely on the essentials. It wraps the native `fetch` API to provide a familiar interceptor pattern and configuration merging without the bloat of a full-featured library.

> **Philosophy**: "Only essential and required things."

## 🧠 Architecture & Flow

Fetchify uses a Promise chaining mechanism to handle request and response interceptors around the core `fetch` call.

```mermaid
sequenceDiagram
    participant User
    participant Fetchify
    participant RequestInterceptors
    participant Dispatcher
    participant NativeFetch
    participant ResponseInterceptors

    User->>Fetchify: api.get('/posts')
    Fetchify->>Fetchify: Merge Config
    
    note over Fetchify, ResponseInterceptors: Promise Chain Construction
    
    Fetchify->>RequestInterceptors: Run Request Interceptors
    RequestInterceptors-->>Dispatcher: Config (modified)
    
    Dispatcher->>NativeFetch: fetch(url, config)
    NativeFetch-->>Dispatcher: Response
    
    Dispatcher->>ResponseInterceptors: Run Response Interceptors
    ResponseInterceptors-->>User: Response (or fail)
```

### Key Components

1.  **Request Construction**:
    *   `Fetchify` class holds the master config.
    *   Every request merges the instance config with request-specific config.
    *   It creates a Promise chain starting with the config.

2.  **Interceptors Loop**:
    *   The "chain" array is constructed: `[...requestInterceptors, dispatchRequest, ...responseInterceptors]`.
    *   It iterates through this chain using `.then(onFulfilled, onRejected)`, passing the result of the previous step to the next.

3.  **`dispatchRequest`**:
    *   The core middleware.
    *   Handles **timeout** logic using `AbortController`.
    *   Executes the native `fetch`.

## ✨ Features (The Essentials)

*   **Interceptors**: Hook into requests before they are sent, and responses before they reach your code.
*   **Timeouts**: Easy timeout configuration (default 1000ms) that aborts the request.
*   **Config Merging**: Global config + Per-request config.
*   **Shorthand Methods**: `.get()`, `.post()`, `.put()`, `.delete()`, `.patch()`.
*   **Automatic JSON**: Helper methods automatically stringify the body for JSON requests.
*   **Native Fetch**: Built on top of the modern standard `fetch` API.

## 📝 Usage

### Setup

```javascript
import fetchify from "./fetchify.js";

// Create an instance
const api = fetchify.create({
  baseURL: "https://jsonplaceholder.typicode.com",
  timeout: 5000, 
  headers: { "Content-Type": "application/json" },
});
```

### Adding Interceptors

```javascript
// Request Interceptor
api.addRequestInterceptors(
  (config) => {
    console.log("Starting Request to", config.url);
    // You can inject tokens here
    // config.headers['Authorization'] = 'Bearer ...'
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
api.addResponseInterceptors(
  (response) => {
    // You could automatically parse JSON here if you wanted
    // return response.json();
    return response;
  },
  (error) => Promise.reject(error)
);
```

### Making Requests

```javascript
async function getData() {
  try {
    const response = await api.get("/posts/1");
    if (response.ok) {
        const data = await response.json();
        console.log(data);
    }
  } catch (error) {
    console.error("Request failed:", error);
  }
}
```

## ✅ Project Status: TODOs

### Done
- [v] **Core Architecture**: Class-based structure with `create` factory.
- [v] **Interceptor System**: Full support for Request and Response interceptors (Success & Error paths).
- [v] **Timeouts**: Implemented using `AbortController`.
- [v] **HTTP Methods**: Support for GET, POST, PUT, DELETE, PATCH.
- [v] **Native Fetch**: Successfully using native `fetch` (Node 18+ or Browser).

### Left to Add / Future Improvements
- [ ] **Response Transform**: Currently returns the raw `Response` object. Could add `transformResponse` to auto-parse JSON (like Axios `data` property).
- [ ] **Error Handling**: Enhance error objects (currently passes raw fetch errors).
- [ ] **Query Params**: Internal serializer for `params` object (currently assumes URL string includes params).
- [ ] **Browser vs Node Detection**: Currently assumes `fetch` exists globally.
