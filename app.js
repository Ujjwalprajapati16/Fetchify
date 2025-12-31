import fetchify from "./fetchify.js";

const api = fetchify.create({
  baseURL: "https://jsonplaceholder.typicode.com",
  timeout: 1000,
  headers: { "Content-Type": "application/json" },
});

api.addRequestInterceptors(
  function (config) {
    return config;
  },
  function (err) {
    return Promise.reject(err);
  }
);

api.addResponseInterceptors(
  function (response) {
    return response;
  },
  function (err) {
    return Promise.reject(err);
  }
);

function addPost(data) {
  return api.post("/posts", data, {
    "Content-type": "application/json; charset=UTF-8",
  });
}

function getPost(id) {
  return api.get(`/posts/${id}`);
}

async function main() {
  // const response = await addPost({ title: "pikachu", body: "pikachu", userId: 2 });
  const response = await getPost(100);
  const data = await response.json();
  console.log(data);
}

main();
