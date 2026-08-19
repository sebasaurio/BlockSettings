// src/api/config.js
var config = { runtime: "nodejs" };
var ALLOWED_MODES = /* @__PURE__ */ new Set(["local", "external", "auto"]);
var rawMode = process.env.BSG_PROXY_MODE;
var mode = ALLOWED_MODES.has(rawMode) ? rawMode : "auto";
var body = "window.__BSG_CONFIG__ = " + JSON.stringify({ proxyMode: mode }) + ";\n";
var config_default = {
  fetch() {
    return new Response(body, {
      headers: {
        "content-type": "application/javascript; charset=utf-8",
        "cache-control": "no-store"
      }
    });
  }
};
export {
  config,
  config_default as default
};
