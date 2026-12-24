function abortOnClose(res) {
  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableFinished) {
      console.log("Request cancelled");
      controller.abort();
    }
  });
  return controller.signal;
}

module.exports = { abortOnClose };