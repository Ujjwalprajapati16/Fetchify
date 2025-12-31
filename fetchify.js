class Fetchify {
  config = {
    timeout: 1000,
    headers: { "Content-Type": "application/json" },
  };

  requestInterceptors = [];
  responseInterceptors = [];
  constructor(config) {
    this.config = this.mergeConfig(config);
  }

  async request(url, config) {
    this.config = this.mergeConfig(config);

    let promise = Promise.resolve({ url, config: this.config });

    const chain = [
      ...this.requestInterceptors,
      {
        onFulfilled: this.dispatchRequest.bind(this),
        onRejected: (err) => Promise.reject(err),
      },
      ...this.responseInterceptors,
    ];

    for (const { onFulfilled, onRejected } of chain) {
      promise = promise.then(onFulfilled, onRejected);
    }

    return promise;
  }

  async dispatchRequest({ url, config }) {
    this.config = this.mergeConfig(config);
    const abortController = new AbortController();
    const timeout = this.config.timeout || 0;

    let timeoutId;
    if (timeout) {
      timeoutId = setTimeout(() => {
        abortController.abort();
      }, timeout);
    }

    try {
      const response = await fetch(`${this.config.baseURL}${url.url}`, {
        ...this.config,
        signal: abortController.signal,
      });

      return response;
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }
  }

  async get(url, config) {
    return this.request({
      url,
      config: {
        ...config,
        method: "GET",
      },
    });
  }

  async post(url, data, config) {
    return this.request({
      url,
      config: {
        ...config,
        method: "POST",
        body: JSON.stringify(data),
      },
    });
  }

  async put(url, data, config) {
    return this.request({
      url,
      config: {
        ...config,
        method: "PUT",
        body: JSON.stringify(data),
      },
    });
  }

  async delete(url, config) {
    return this.request({
      url,
      config: {
        ...config,
        method: "DELETE",
      },
    });
  }

  async patch(url, data, config) {
    return this.request({
      url,
      config: {
        ...config,
        method: "PATCH",
        body: JSON.stringify(data),
      },
    });
  }

  mergeConfig(config) {
    return {
      ...this.config,
      ...config,
      headers: {
        ...(this.config.headers || {}),
        ...(config?.headers || {}),
      },
    };
  }

  addRequestInterceptors(onFulfilled, onRejected) {
    this.requestInterceptors.push({
      onFulfilled,
      onRejected,
    });
  }

  addResponseInterceptors(onFulfilled, onRejected) {
    this.responseInterceptors.push({
      onFulfilled,
      onRejected,
    });
  }
}

function create(config) {
  return new Fetchify(config);
}

export default {
  create,
};
