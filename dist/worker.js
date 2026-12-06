// lib/worker.ts
import * as Comlink from "comlink";

// lib/utils/strip-comments.ts
var stripComments = (code) => {
  let out = "";
  let i = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];
    if (!inDouble && !inTemplate && ch === "'" && code[i - 1] !== "\\") {
      inSingle = !inSingle;
      out += ch;
      i++;
      continue;
    }
    if (!inSingle && !inTemplate && ch === '"' && code[i - 1] !== "\\") {
      inDouble = !inDouble;
      out += ch;
      i++;
      continue;
    }
    if (!inSingle && !inDouble && ch === "`" && code[i - 1] !== "\\") {
      inTemplate = !inTemplate;
      out += ch;
      i++;
      continue;
    }
    if (!inSingle && !inDouble && !inTemplate) {
      if (ch === "/" && next === "/") {
        out += "  ";
        i += 2;
        while (i < code.length && code[i] !== "\n") {
          out += " ";
          i++;
        }
        continue;
      }
      if (ch === "/" && next === "*") {
        out += "  ";
        i += 2;
        while (i < code.length) {
          if (code[i] === "\n") out += "\n";
          else out += " ";
          if (code[i] === "*" && code[i + 1] === "/") {
            out += " ";
            i += 2;
            break;
          }
          i++;
        }
        continue;
      }
    }
    out += ch;
    i++;
  }
  return out;
};

// lib/utils/get-imports-from-code.ts
var getImportsFromCode = (code) => {
  const strippedCode = stripComments(code);
  const importRegex = /(?:^|[;\n\r}])\s*import\s*(?:(?:[\w$]+\s*,\s*)?(?:\*\s*as\s+[\w$]+|\{[^}]+\}|[\w$]+)\s*from\s*)?['"]([^'"]+)['"]/gm;
  const imports = [];
  let match;
  while ((match = importRegex.exec(strippedCode)) !== null) {
    const fullMatch = match[0];
    if (/\bimport\s+type\b/.test(fullMatch)) {
      continue;
    }
    imports.push(match[1]);
  }
  const reExportRegex = /^\s*export\s+(?:type\s+)?(?:\*\s+as\s+[\w$]+|\*|\{[^}]+\})\s+from\s*['"](.+?)['"]/gm;
  let reExportMatch;
  while ((reExportMatch = reExportRegex.exec(strippedCode)) !== null) {
    const fullMatch = reExportMatch[0];
    if (/^\s*export\s+type\b/.test(fullMatch)) {
      continue;
    }
    imports.push(reExportMatch[1]);
  }
  const requireRegex = /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  let requireMatch = requireRegex.exec(strippedCode);
  while (requireMatch !== null) {
    imports.push(requireMatch[1]);
    requireMatch = requireRegex.exec(strippedCode);
  }
  return imports;
};

// lib/shared/obj-path.ts
function getObjectPaths(obj, prefix = "") {
  const paths = [];
  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) {
      continue;
    }
    const value = obj[key];
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      const subPaths = getObjectPaths(value, path);
      paths.push(...subPaths);
    } else {
      paths.push(path);
    }
  }
  return paths;
}
function getValueAtPath(obj, path) {
  const keys = path.split(".");
  let current = obj;
  for (const key of keys) {
    current = current[key];
  }
  return current;
}

// lib/worker.ts
var getWebWorkerEntrypointCdnUrls = (evalVersion = "latest") => [
  `https://jscdn.tscircuit.com/@tscircuit/eval/${evalVersion}/dist/webworker/entrypoint.js`,
  `https://cdn.jsdelivr.net/npm/@tscircuit/eval@${evalVersion}/dist/webworker/entrypoint.js`,
  `https://unpkg.com/@tscircuit/eval@${evalVersion}/dist/webworker/entrypoint.js`
];
var fetchWebWorkerEntrypointBlobFromCdn = async (evalVersion = "latest", verbose = false) => {
  let lastError;
  for (const cdnUrl of getWebWorkerEntrypointCdnUrls(evalVersion)) {
    try {
      const response = await globalThis.fetch(cdnUrl);
      if (!response.ok) {
        throw new Error(
          `Failed to fetch webworker entrypoint from ${cdnUrl}: ${response.status} ${response.statusText}`
        );
      }
      return await response.blob();
    } catch (error) {
      lastError = error;
      if (verbose) {
        console.warn(
          `[Worker] Failed to fetch webworker entrypoint from ${cdnUrl}, trying next CDN fallback if available`,
          error
        );
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Failed to fetch webworker entrypoint from CDN fallbacks");
};
var createCircuitWebWorker = async (configuration) => {
  const existingWorker = globalThis.TSCIRCUIT_GLOBAL_CIRCUIT_WORKER;
  if (existingWorker && typeof existingWorker.kill === "function") {
    if (configuration.verbose) {
      console.log("[Worker] Killing previous global worker instance...");
    }
    try {
      await existingWorker.kill();
    } catch (e) {
      if (configuration.verbose) {
        console.warn(
          "[Worker] Error killing previous global worker instance:",
          e
        );
      }
      if (globalThis.TSCIRCUIT_GLOBAL_CIRCUIT_WORKER === existingWorker) {
        globalThis.TSCIRCUIT_GLOBAL_CIRCUIT_WORKER = void 0;
      }
    }
  }
  if (configuration.verbose) {
    console.log(
      "[Worker] Creating circuit web worker with config:",
      configuration
    );
  }
  let workerBlobUrl = configuration.webWorkerBlobUrl ?? configuration.webWorkerUrl;
  if (!workerBlobUrl) {
    const workerBlob = await fetchWebWorkerEntrypointBlobFromCdn(
      configuration.evalVersion ?? "latest",
      configuration.verbose
    );
    workerBlobUrl = URL.createObjectURL(workerBlob);
  }
  const rawWorker = new Worker(workerBlobUrl, { type: "module" });
  let workerInitError;
  rawWorker.addEventListener("error", (event) => {
    console.error("[Worker] Error in worker", event);
    workerInitError = event;
  });
  rawWorker.addEventListener("unhandledrejection", (event) => {
    console.error("[Worker] Unhandled rejection in worker", event);
  });
  rawWorker.addEventListener("messageerror", (event) => {
    console.error("[Worker] Message error in worker", event);
  });
  const earlyMessageHandler = (event) => {
    console.log("[Worker] Message in worker", event);
  };
  rawWorker.addEventListener("message", earlyMessageHandler);
  rawWorker.addEventListener("message", async (event) => {
    const data = event.data;
    if (data?.type !== "worker_fetch") return;
    try {
      const response = await globalThis.fetch(data.input, data.init);
      const body = await response.text();
      rawWorker.postMessage({
        type: "worker_fetch_result",
        requestId: data.requestId,
        success: true,
        response: {
          body,
          status: response.status,
          statusText: response.statusText,
          headers: (() => {
            const obj = {};
            response.headers.forEach((value, key) => {
              obj[key] = value;
            });
            return obj;
          })()
        }
      });
    } catch (err) {
      rawWorker.postMessage({
        type: "worker_fetch_result",
        requestId: data.requestId,
        success: false,
        error: {
          name: err.name,
          message: err.message,
          stack: err.stack
        }
      });
    }
  });
  if (workerInitError) {
    throw workerInitError;
  }
  const comlinkWorker = Comlink.wrap(rawWorker);
  rawWorker.removeEventListener("message", earlyMessageHandler);
  function serializeReactElement(element) {
    if (!element || typeof element !== "object") {
      return element;
    }
    if (element.type && element.props !== void 0) {
      return {
        __isSerializedReactElement: true,
        type: element.type,
        props: serializeProps(element.props),
        key: element.key
      };
    }
    return element;
  }
  function serializeProps(props) {
    if (!props || typeof props !== "object") {
      return props;
    }
    const serialized = {};
    for (const [key, value] of Object.entries(props)) {
      if (key === "children") {
        if (Array.isArray(value)) {
          serialized.children = value.map(serializeReactElement);
        } else {
          serialized.children = serializeReactElement(value);
        }
      } else {
        serialized[key] = value;
      }
    }
    return serialized;
  }
  if (configuration.enableFetchProxy) {
    rawWorker.postMessage({ type: "override_global_fetch" });
  }
  if (configuration.disableCdnLoading) {
    await comlinkWorker.setDisableCdnLoading(true);
  }
  if (configuration.snippetsApiBaseUrl) {
    await comlinkWorker.setSnippetsApiBaseUrl(configuration.snippetsApiBaseUrl);
  }
  if (configuration.tscircuitSessionToken) {
    await comlinkWorker.setTscircuitSessionToken(
      configuration.tscircuitSessionToken
    );
  }
  if (configuration.easyEdaProxyConfig) {
    await comlinkWorker.setEasyEdaProxyConfig(configuration.easyEdaProxyConfig);
  }
  if (configuration.partsEngineOptions) {
    await comlinkWorker.setPartsEngineOptions(configuration.partsEngineOptions);
  }
  const maybeProxy = (value) => {
    if (typeof value === "function") {
      return Comlink.proxy(value);
    }
    return value;
  };
  if (configuration.platform) {
    for (const path of getObjectPaths(configuration.platform)) {
      await comlinkWorker.setPlatformConfigProperty(
        path,
        maybeProxy(getValueAtPath(configuration.platform, path))
      ).catch((e) => {
        throw new Error(
          `Error setting platform config property ${path}: ${e instanceof Error ? e.message : String(e)}`
        );
      });
    }
  }
  if (configuration.projectConfig) {
    for (const path of getObjectPaths(configuration.projectConfig)) {
      await comlinkWorker.setProjectConfigProperty(
        path,
        maybeProxy(getValueAtPath(configuration.projectConfig, path))
      ).catch((e) => {
        throw new Error(
          `Error setting project config property ${path}: ${e instanceof Error ? e.message : String(e)}`
        );
      });
    }
  }
  let isTerminated = false;
  const wrapper = {
    clearEventListeners: comlinkWorker.clearEventListeners.bind(comlinkWorker),
    enableDebug: async (...args) => {
      if (isTerminated) {
        throw new Error("CircuitWebWorker was terminated, can't enableDebug");
      }
      return comlinkWorker.enableDebug.bind(comlinkWorker)(...args);
    },
    version: comlinkWorker.version.bind(comlinkWorker),
    execute: async (...args) => {
      if (isTerminated) {
        throw new Error("CircuitWebWorker was terminated, can't execute");
      }
      return comlinkWorker.execute.bind(comlinkWorker)(...args);
    },
    executeComponent: async (component) => {
      if (isTerminated) {
        throw new Error(
          "CircuitWebWorker was terminated, can't executeComponent"
        );
      }
      if (typeof component === "function") {
        return comlinkWorker.executeComponent.bind(comlinkWorker)(component);
      }
      if (component && typeof component === "object" && component.type) {
        const serializedElement = serializeReactElement(component);
        return comlinkWorker.executeComponent.bind(comlinkWorker)(
          serializedElement
        );
      }
      return comlinkWorker.executeComponent.bind(comlinkWorker)(component);
    },
    executeWithFsMap: async (...args) => {
      if (isTerminated) {
        throw new Error(
          "CircuitWebWorker was terminated, can't executeWithFsMap"
        );
      }
      return comlinkWorker.executeWithFsMap.bind(comlinkWorker)(...args);
    },
    renderUntilSettled: comlinkWorker.renderUntilSettled.bind(comlinkWorker),
    getCircuitJson: comlinkWorker.getCircuitJson.bind(comlinkWorker),
    on: (event, callback) => {
      const proxiedCallback = Comlink.proxy(callback);
      comlinkWorker.on(event, proxiedCallback);
    },
    kill: async () => {
      comlinkWorker[Comlink.releaseProxy]();
      rawWorker.terminate();
      isTerminated = true;
      if (globalThis.TSCIRCUIT_GLOBAL_CIRCUIT_WORKER === wrapper) {
        globalThis.TSCIRCUIT_GLOBAL_CIRCUIT_WORKER = void 0;
      }
    }
  };
  wrapper.__rawWorker = rawWorker;
  globalThis.TSCIRCUIT_GLOBAL_CIRCUIT_WORKER = wrapper;
  return wrapper;
};
export {
  createCircuitWebWorker,
  fetchWebWorkerEntrypointBlobFromCdn,
  getImportsFromCode,
  getWebWorkerEntrypointCdnUrls
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vbGliL3dvcmtlci50cyIsICIuLi9saWIvdXRpbHMvc3RyaXAtY29tbWVudHMudHMiLCAiLi4vbGliL3V0aWxzL2dldC1pbXBvcnRzLWZyb20tY29kZS50cyIsICIuLi9saWIvc2hhcmVkL29iai1wYXRoLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgKiBhcyBDb21saW5rIGZyb20gXCJjb21saW5rXCJcbmV4cG9ydCAqIGZyb20gXCIuL3V0aWxzL2luZGV4XCJcbmltcG9ydCB0eXBlIHtcbiAgSW50ZXJuYWxXZWJXb3JrZXJBcGksXG4gIFdlYldvcmtlckNvbmZpZ3VyYXRpb24sXG4gIENpcmN1aXRXZWJXb3JrZXIsXG4gIFBhcnRzRW5naW5lT3B0aW9ucyxcbn0gZnJvbSBcIi4vc2hhcmVkL3R5cGVzXCJcbmltcG9ydCB0eXBlIHsgUm9vdENpcmN1aXRFdmVudE5hbWUgfSBmcm9tIFwiLi9zaGFyZWQvdHlwZXNcIlxuaW1wb3J0IHsgZ2V0T2JqZWN0UGF0aHMsIGdldFZhbHVlQXRQYXRoIH0gZnJvbSBcIi4vc2hhcmVkL29iai1wYXRoXCJcblxuZXhwb3J0IHR5cGUgeyBDaXJjdWl0V2ViV29ya2VyLCBXZWJXb3JrZXJDb25maWd1cmF0aW9uLCBQYXJ0c0VuZ2luZU9wdGlvbnMgfVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIFRTQ0lSQ1VJVF9HTE9CQUxfQ0lSQ1VJVF9XT1JLRVI6IENpcmN1aXRXZWJXb3JrZXIgfCB1bmRlZmluZWRcbiAgfVxuICB2YXIgVFNDSVJDVUlUX0dMT0JBTF9DSVJDVUlUX1dPUktFUjogQ2lyY3VpdFdlYldvcmtlciB8IHVuZGVmaW5lZFxufVxuXG5leHBvcnQgY29uc3QgZ2V0V2ViV29ya2VyRW50cnlwb2ludENkblVybHMgPSAoZXZhbFZlcnNpb24gPSBcImxhdGVzdFwiKSA9PiBbXG4gIGBodHRwczovL2pzY2RuLnRzY2lyY3VpdC5jb20vQHRzY2lyY3VpdC9ldmFsLyR7ZXZhbFZlcnNpb259L2Rpc3Qvd2Vid29ya2VyL2VudHJ5cG9pbnQuanNgLFxuICBgaHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9AdHNjaXJjdWl0L2V2YWxAJHtldmFsVmVyc2lvbn0vZGlzdC93ZWJ3b3JrZXIvZW50cnlwb2ludC5qc2AsXG4gIGBodHRwczovL3VucGtnLmNvbS9AdHNjaXJjdWl0L2V2YWxAJHtldmFsVmVyc2lvbn0vZGlzdC93ZWJ3b3JrZXIvZW50cnlwb2ludC5qc2AsXG5dXG5cbmV4cG9ydCBjb25zdCBmZXRjaFdlYldvcmtlckVudHJ5cG9pbnRCbG9iRnJvbUNkbiA9IGFzeW5jIChcbiAgZXZhbFZlcnNpb24gPSBcImxhdGVzdFwiLFxuICB2ZXJib3NlID0gZmFsc2UsXG4pOiBQcm9taXNlPEJsb2I+ID0+IHtcbiAgbGV0IGxhc3RFcnJvcjogdW5rbm93blxuXG4gIGZvciAoY29uc3QgY2RuVXJsIG9mIGdldFdlYldvcmtlckVudHJ5cG9pbnRDZG5VcmxzKGV2YWxWZXJzaW9uKSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXNwb25zZSA9IGF3YWl0IGdsb2JhbFRoaXMuZmV0Y2goY2RuVXJsKVxuICAgICAgaWYgKCFyZXNwb25zZS5vaykge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXG4gICAgICAgICAgYEZhaWxlZCB0byBmZXRjaCB3ZWJ3b3JrZXIgZW50cnlwb2ludCBmcm9tICR7Y2RuVXJsfTogJHtyZXNwb25zZS5zdGF0dXN9ICR7cmVzcG9uc2Uuc3RhdHVzVGV4dH1gLFxuICAgICAgICApXG4gICAgICB9XG4gICAgICByZXR1cm4gYXdhaXQgcmVzcG9uc2UuYmxvYigpXG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGxhc3RFcnJvciA9IGVycm9yXG4gICAgICBpZiAodmVyYm9zZSkge1xuICAgICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICAgYFtXb3JrZXJdIEZhaWxlZCB0byBmZXRjaCB3ZWJ3b3JrZXIgZW50cnlwb2ludCBmcm9tICR7Y2RuVXJsfSwgdHJ5aW5nIG5leHQgQ0ROIGZhbGxiYWNrIGlmIGF2YWlsYWJsZWAsXG4gICAgICAgICAgZXJyb3IsXG4gICAgICAgIClcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICB0aHJvdyBsYXN0RXJyb3IgaW5zdGFuY2VvZiBFcnJvclxuICAgID8gbGFzdEVycm9yXG4gICAgOiBuZXcgRXJyb3IoXCJGYWlsZWQgdG8gZmV0Y2ggd2Vid29ya2VyIGVudHJ5cG9pbnQgZnJvbSBDRE4gZmFsbGJhY2tzXCIpXG59XG5cbmV4cG9ydCBjb25zdCBjcmVhdGVDaXJjdWl0V2ViV29ya2VyID0gYXN5bmMgKFxuICBjb25maWd1cmF0aW9uOiBQYXJ0aWFsPFdlYldvcmtlckNvbmZpZ3VyYXRpb24+LFxuKTogUHJvbWlzZTxDaXJjdWl0V2ViV29ya2VyPiA9PiB7XG4gIC8vIEtpbGwgZXhpc3RpbmcgZ2xvYmFsIHdvcmtlciBpbnN0YW5jZSBpZiBwcmVzZW50XG4gIGNvbnN0IGV4aXN0aW5nV29ya2VyID0gZ2xvYmFsVGhpcy5UU0NJUkNVSVRfR0xPQkFMX0NJUkNVSVRfV09SS0VSXG4gIGlmIChleGlzdGluZ1dvcmtlciAmJiB0eXBlb2YgZXhpc3RpbmdXb3JrZXIua2lsbCA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgaWYgKGNvbmZpZ3VyYXRpb24udmVyYm9zZSkge1xuICAgICAgY29uc29sZS5sb2coXCJbV29ya2VyXSBLaWxsaW5nIHByZXZpb3VzIGdsb2JhbCB3b3JrZXIgaW5zdGFuY2UuLi5cIilcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGV4aXN0aW5nV29ya2VyLmtpbGwoKVxuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIGlmIChjb25maWd1cmF0aW9uLnZlcmJvc2UpIHtcbiAgICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAgIFwiW1dvcmtlcl0gRXJyb3Iga2lsbGluZyBwcmV2aW91cyBnbG9iYWwgd29ya2VyIGluc3RhbmNlOlwiLFxuICAgICAgICAgIGUsXG4gICAgICAgIClcbiAgICAgIH1cbiAgICAgIC8vIEVuc3VyZSB0aGUga2V5IGlzIGNsZWFyZWQgZXZlbiBpZiBraWxsIHRocm93cyBhbiBlcnJvclxuICAgICAgaWYgKGdsb2JhbFRoaXMuVFNDSVJDVUlUX0dMT0JBTF9DSVJDVUlUX1dPUktFUiA9PT0gZXhpc3RpbmdXb3JrZXIpIHtcbiAgICAgICAgZ2xvYmFsVGhpcy5UU0NJUkNVSVRfR0xPQkFMX0NJUkNVSVRfV09SS0VSID0gdW5kZWZpbmVkXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgaWYgKGNvbmZpZ3VyYXRpb24udmVyYm9zZSkge1xuICAgIGNvbnNvbGUubG9nKFxuICAgICAgXCJbV29ya2VyXSBDcmVhdGluZyBjaXJjdWl0IHdlYiB3b3JrZXIgd2l0aCBjb25maWc6XCIsXG4gICAgICBjb25maWd1cmF0aW9uLFxuICAgIClcbiAgfVxuXG4gIGxldCB3b3JrZXJCbG9iVXJsID1cbiAgICBjb25maWd1cmF0aW9uLndlYldvcmtlckJsb2JVcmwgPz8gY29uZmlndXJhdGlvbi53ZWJXb3JrZXJVcmxcblxuICBpZiAoIXdvcmtlckJsb2JVcmwpIHtcbiAgICBjb25zdCB3b3JrZXJCbG9iID0gYXdhaXQgZmV0Y2hXZWJXb3JrZXJFbnRyeXBvaW50QmxvYkZyb21DZG4oXG4gICAgICBjb25maWd1cmF0aW9uLmV2YWxWZXJzaW9uID8/IFwibGF0ZXN0XCIsXG4gICAgICBjb25maWd1cmF0aW9uLnZlcmJvc2UsXG4gICAgKVxuICAgIHdvcmtlckJsb2JVcmwgPSBVUkwuY3JlYXRlT2JqZWN0VVJMKHdvcmtlckJsb2IpXG4gIH1cblxuICBjb25zdCByYXdXb3JrZXIgPSBuZXcgV29ya2VyKHdvcmtlckJsb2JVcmwsIHsgdHlwZTogXCJtb2R1bGVcIiB9KVxuICBsZXQgd29ya2VySW5pdEVycm9yOiBhbnlcbiAgcmF3V29ya2VyLmFkZEV2ZW50TGlzdGVuZXIoXCJlcnJvclwiLCAoZXZlbnQpID0+IHtcbiAgICBjb25zb2xlLmVycm9yKFwiW1dvcmtlcl0gRXJyb3IgaW4gd29ya2VyXCIsIGV2ZW50KVxuICAgIHdvcmtlckluaXRFcnJvciA9IGV2ZW50XG4gIH0pXG4gIHJhd1dvcmtlci5hZGRFdmVudExpc3RlbmVyKFwidW5oYW5kbGVkcmVqZWN0aW9uXCIsIChldmVudCkgPT4ge1xuICAgIGNvbnNvbGUuZXJyb3IoXCJbV29ya2VyXSBVbmhhbmRsZWQgcmVqZWN0aW9uIGluIHdvcmtlclwiLCBldmVudClcbiAgfSlcbiAgcmF3V29ya2VyLmFkZEV2ZW50TGlzdGVuZXIoXCJtZXNzYWdlZXJyb3JcIiwgKGV2ZW50KSA9PiB7XG4gICAgY29uc29sZS5lcnJvcihcIltXb3JrZXJdIE1lc3NhZ2UgZXJyb3IgaW4gd29ya2VyXCIsIGV2ZW50KVxuICB9KVxuICBjb25zdCBlYXJseU1lc3NhZ2VIYW5kbGVyID0gKGV2ZW50OiBNZXNzYWdlRXZlbnQpID0+IHtcbiAgICBjb25zb2xlLmxvZyhcIltXb3JrZXJdIE1lc3NhZ2UgaW4gd29ya2VyXCIsIGV2ZW50KVxuICB9XG4gIHJhd1dvcmtlci5hZGRFdmVudExpc3RlbmVyKFwibWVzc2FnZVwiLCBlYXJseU1lc3NhZ2VIYW5kbGVyKVxuXG4gIC8vIEhhbmRsZSBmZXRjaCByZXF1ZXN0cyBmcm9tIHRoZSB3b3JrZXJcbiAgcmF3V29ya2VyLmFkZEV2ZW50TGlzdGVuZXIoXCJtZXNzYWdlXCIsIGFzeW5jIChldmVudDogTWVzc2FnZUV2ZW50KSA9PiB7XG4gICAgY29uc3QgZGF0YSA9IGV2ZW50LmRhdGFcbiAgICBpZiAoZGF0YT8udHlwZSAhPT0gXCJ3b3JrZXJfZmV0Y2hcIikgcmV0dXJuXG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBnbG9iYWxUaGlzLmZldGNoKGRhdGEuaW5wdXQsIGRhdGEuaW5pdClcbiAgICAgIGNvbnN0IGJvZHkgPSBhd2FpdCByZXNwb25zZS50ZXh0KClcbiAgICAgIHJhd1dvcmtlci5wb3N0TWVzc2FnZSh7XG4gICAgICAgIHR5cGU6IFwid29ya2VyX2ZldGNoX3Jlc3VsdFwiLFxuICAgICAgICByZXF1ZXN0SWQ6IGRhdGEucmVxdWVzdElkLFxuICAgICAgICBzdWNjZXNzOiB0cnVlLFxuICAgICAgICByZXNwb25zZToge1xuICAgICAgICAgIGJvZHksXG4gICAgICAgICAgc3RhdHVzOiByZXNwb25zZS5zdGF0dXMsXG4gICAgICAgICAgc3RhdHVzVGV4dDogcmVzcG9uc2Uuc3RhdHVzVGV4dCxcbiAgICAgICAgICBoZWFkZXJzOiAoKCkgPT4ge1xuICAgICAgICAgICAgY29uc3Qgb2JqOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge31cbiAgICAgICAgICAgIHJlc3BvbnNlLmhlYWRlcnMuZm9yRWFjaCgodmFsdWUsIGtleSkgPT4ge1xuICAgICAgICAgICAgICBvYmpba2V5XSA9IHZhbHVlXG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgcmV0dXJuIG9ialxuICAgICAgICAgIH0pKCksXG4gICAgICAgIH0sXG4gICAgICB9KVxuICAgIH0gY2F0Y2ggKGVycjogYW55KSB7XG4gICAgICByYXdXb3JrZXIucG9zdE1lc3NhZ2Uoe1xuICAgICAgICB0eXBlOiBcIndvcmtlcl9mZXRjaF9yZXN1bHRcIixcbiAgICAgICAgcmVxdWVzdElkOiBkYXRhLnJlcXVlc3RJZCxcbiAgICAgICAgc3VjY2VzczogZmFsc2UsXG4gICAgICAgIGVycm9yOiB7XG4gICAgICAgICAgbmFtZTogZXJyLm5hbWUsXG4gICAgICAgICAgbWVzc2FnZTogZXJyLm1lc3NhZ2UsXG4gICAgICAgICAgc3RhY2s6IGVyci5zdGFjayxcbiAgICAgICAgfSxcbiAgICAgIH0pXG4gICAgfVxuICB9KVxuXG4gIGlmICh3b3JrZXJJbml0RXJyb3IpIHtcbiAgICB0aHJvdyB3b3JrZXJJbml0RXJyb3JcbiAgfVxuXG4gIGNvbnN0IGNvbWxpbmtXb3JrZXIgPSBDb21saW5rLndyYXA8SW50ZXJuYWxXZWJXb3JrZXJBcGk+KHJhd1dvcmtlcilcblxuICByYXdXb3JrZXIucmVtb3ZlRXZlbnRMaXN0ZW5lcihcIm1lc3NhZ2VcIiwgZWFybHlNZXNzYWdlSGFuZGxlcilcblxuICAvLyBIZWxwZXIgdG8gc2VyaWFsaXplIFJlYWN0IGVsZW1lbnRzIGZvciBjcm9zcy13b3JrZXIgY29tbXVuaWNhdGlvblxuICBmdW5jdGlvbiBzZXJpYWxpemVSZWFjdEVsZW1lbnQoZWxlbWVudDogYW55KTogYW55IHtcbiAgICBpZiAoIWVsZW1lbnQgfHwgdHlwZW9mIGVsZW1lbnQgIT09IFwib2JqZWN0XCIpIHtcbiAgICAgIHJldHVybiBlbGVtZW50XG4gICAgfVxuXG4gICAgaWYgKGVsZW1lbnQudHlwZSAmJiBlbGVtZW50LnByb3BzICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIC8vIFRoaXMgaXMgYSBSZWFjdCBlbGVtZW50XG4gICAgICByZXR1cm4ge1xuICAgICAgICBfX2lzU2VyaWFsaXplZFJlYWN0RWxlbWVudDogdHJ1ZSxcbiAgICAgICAgdHlwZTogZWxlbWVudC50eXBlLFxuICAgICAgICBwcm9wczogc2VyaWFsaXplUHJvcHMoZWxlbWVudC5wcm9wcyksXG4gICAgICAgIGtleTogZWxlbWVudC5rZXksXG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGVsZW1lbnRcbiAgfVxuXG4gIGZ1bmN0aW9uIHNlcmlhbGl6ZVByb3BzKHByb3BzOiBhbnkpOiBhbnkge1xuICAgIGlmICghcHJvcHMgfHwgdHlwZW9mIHByb3BzICE9PSBcIm9iamVjdFwiKSB7XG4gICAgICByZXR1cm4gcHJvcHNcbiAgICB9XG5cbiAgICBjb25zdCBzZXJpYWxpemVkOiBhbnkgPSB7fVxuICAgIGZvciAoY29uc3QgW2tleSwgdmFsdWVdIG9mIE9iamVjdC5lbnRyaWVzKHByb3BzKSkge1xuICAgICAgaWYgKGtleSA9PT0gXCJjaGlsZHJlblwiKSB7XG4gICAgICAgIGlmIChBcnJheS5pc0FycmF5KHZhbHVlKSkge1xuICAgICAgICAgIHNlcmlhbGl6ZWQuY2hpbGRyZW4gPSB2YWx1ZS5tYXAoc2VyaWFsaXplUmVhY3RFbGVtZW50KVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlcmlhbGl6ZWQuY2hpbGRyZW4gPSBzZXJpYWxpemVSZWFjdEVsZW1lbnQodmFsdWUpXG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlcmlhbGl6ZWRba2V5XSA9IHZhbHVlXG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBzZXJpYWxpemVkXG4gIH1cblxuICAvLyBDb25kaXRpb25hbGx5IG92ZXJyaWRlIGdsb2JhbCBmZXRjaCBpbnNpZGUgdGhlIHdvcmtlciB0byByb3V0ZSB0aHJvdWdoIHRoZSBwYXJlbnRcbiAgLy8gT25seSBlbmFibGUgd2hlbiBleHBsaWNpdGx5IHJlcXVlc3RlZCB2aWEgY29uZmlndXJhdGlvblxuICBpZiAoY29uZmlndXJhdGlvbi5lbmFibGVGZXRjaFByb3h5KSB7XG4gICAgcmF3V29ya2VyLnBvc3RNZXNzYWdlKHsgdHlwZTogXCJvdmVycmlkZV9nbG9iYWxfZmV0Y2hcIiB9KVxuICB9XG5cbiAgaWYgKGNvbmZpZ3VyYXRpb24uZGlzYWJsZUNkbkxvYWRpbmcpIHtcbiAgICBhd2FpdCBjb21saW5rV29ya2VyLnNldERpc2FibGVDZG5Mb2FkaW5nKHRydWUpXG4gIH1cblxuICBpZiAoY29uZmlndXJhdGlvbi5zbmlwcGV0c0FwaUJhc2VVcmwpIHtcbiAgICBhd2FpdCBjb21saW5rV29ya2VyLnNldFNuaXBwZXRzQXBpQmFzZVVybChjb25maWd1cmF0aW9uLnNuaXBwZXRzQXBpQmFzZVVybClcbiAgfVxuXG4gIGlmIChjb25maWd1cmF0aW9uLnRzY2lyY3VpdFNlc3Npb25Ub2tlbikge1xuICAgIGF3YWl0IGNvbWxpbmtXb3JrZXIuc2V0VHNjaXJjdWl0U2Vzc2lvblRva2VuKFxuICAgICAgY29uZmlndXJhdGlvbi50c2NpcmN1aXRTZXNzaW9uVG9rZW4sXG4gICAgKVxuICB9XG5cbiAgaWYgKGNvbmZpZ3VyYXRpb24uZWFzeUVkYVByb3h5Q29uZmlnKSB7XG4gICAgYXdhaXQgY29tbGlua1dvcmtlci5zZXRFYXN5RWRhUHJveHlDb25maWcoY29uZmlndXJhdGlvbi5lYXN5RWRhUHJveHlDb25maWcpXG4gIH1cblxuICBpZiAoY29uZmlndXJhdGlvbi5wYXJ0c0VuZ2luZU9wdGlvbnMpIHtcbiAgICBhd2FpdCBjb21saW5rV29ya2VyLnNldFBhcnRzRW5naW5lT3B0aW9ucyhjb25maWd1cmF0aW9uLnBhcnRzRW5naW5lT3B0aW9ucylcbiAgfVxuXG4gIGNvbnN0IG1heWJlUHJveHkgPSAodmFsdWU6IGFueSkgPT4ge1xuICAgIGlmICh0eXBlb2YgdmFsdWUgPT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgcmV0dXJuIENvbWxpbmsucHJveHkodmFsdWUpXG4gICAgfVxuICAgIHJldHVybiB2YWx1ZVxuICB9XG4gIGlmIChjb25maWd1cmF0aW9uLnBsYXRmb3JtKSB7XG4gICAgZm9yIChjb25zdCBwYXRoIG9mIGdldE9iamVjdFBhdGhzKGNvbmZpZ3VyYXRpb24ucGxhdGZvcm0pKSB7XG4gICAgICBhd2FpdCBjb21saW5rV29ya2VyXG4gICAgICAgIC5zZXRQbGF0Zm9ybUNvbmZpZ1Byb3BlcnR5KFxuICAgICAgICAgIHBhdGgsXG4gICAgICAgICAgbWF5YmVQcm94eShnZXRWYWx1ZUF0UGF0aChjb25maWd1cmF0aW9uLnBsYXRmb3JtLCBwYXRoKSksXG4gICAgICAgIClcbiAgICAgICAgLmNhdGNoKChlKSA9PiB7XG4gICAgICAgICAgdGhyb3cgbmV3IEVycm9yKFxuICAgICAgICAgICAgYEVycm9yIHNldHRpbmcgcGxhdGZvcm0gY29uZmlnIHByb3BlcnR5ICR7cGF0aH06ICR7ZSBpbnN0YW5jZW9mIEVycm9yID8gZS5tZXNzYWdlIDogU3RyaW5nKGUpfWAsXG4gICAgICAgICAgKVxuICAgICAgICB9KVxuICAgIH1cbiAgfVxuICBpZiAoY29uZmlndXJhdGlvbi5wcm9qZWN0Q29uZmlnKSB7XG4gICAgZm9yIChjb25zdCBwYXRoIG9mIGdldE9iamVjdFBhdGhzKGNvbmZpZ3VyYXRpb24ucHJvamVjdENvbmZpZykpIHtcbiAgICAgIGF3YWl0IGNvbWxpbmtXb3JrZXJcbiAgICAgICAgLnNldFByb2plY3RDb25maWdQcm9wZXJ0eShcbiAgICAgICAgICBwYXRoLFxuICAgICAgICAgIG1heWJlUHJveHkoZ2V0VmFsdWVBdFBhdGgoY29uZmlndXJhdGlvbi5wcm9qZWN0Q29uZmlnLCBwYXRoKSksXG4gICAgICAgIClcbiAgICAgICAgLmNhdGNoKChlKSA9PiB7XG4gICAgICAgICAgdGhyb3cgbmV3IEVycm9yKFxuICAgICAgICAgICAgYEVycm9yIHNldHRpbmcgcHJvamVjdCBjb25maWcgcHJvcGVydHkgJHtwYXRofTogJHtlIGluc3RhbmNlb2YgRXJyb3IgPyBlLm1lc3NhZ2UgOiBTdHJpbmcoZSl9YCxcbiAgICAgICAgICApXG4gICAgICAgIH0pXG4gICAgfVxuICB9XG5cbiAgbGV0IGlzVGVybWluYXRlZCA9IGZhbHNlXG5cbiAgLy8gQ3JlYXRlIGEgd3JhcHBlciB0aGF0IGhhbmRsZXMgZXZlbnRzIGRpcmVjdGx5IHRocm91Z2ggY2lyY3VpdCBpbnN0YW5jZVxuICBjb25zdCB3cmFwcGVyOiBDaXJjdWl0V2ViV29ya2VyID0ge1xuICAgIGNsZWFyRXZlbnRMaXN0ZW5lcnM6IGNvbWxpbmtXb3JrZXIuY2xlYXJFdmVudExpc3RlbmVycy5iaW5kKGNvbWxpbmtXb3JrZXIpLFxuICAgIGVuYWJsZURlYnVnOiBhc3luYyAoLi4uYXJncykgPT4ge1xuICAgICAgaWYgKGlzVGVybWluYXRlZCkge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXCJDaXJjdWl0V2ViV29ya2VyIHdhcyB0ZXJtaW5hdGVkLCBjYW4ndCBlbmFibGVEZWJ1Z1wiKVxuICAgICAgfVxuICAgICAgcmV0dXJuIGNvbWxpbmtXb3JrZXIuZW5hYmxlRGVidWcuYmluZChjb21saW5rV29ya2VyKSguLi5hcmdzKVxuICAgIH0sXG4gICAgdmVyc2lvbjogY29tbGlua1dvcmtlci52ZXJzaW9uLmJpbmQoY29tbGlua1dvcmtlciksXG4gICAgZXhlY3V0ZTogYXN5bmMgKC4uLmFyZ3MpID0+IHtcbiAgICAgIGlmIChpc1Rlcm1pbmF0ZWQpIHtcbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQ2lyY3VpdFdlYldvcmtlciB3YXMgdGVybWluYXRlZCwgY2FuJ3QgZXhlY3V0ZVwiKVxuICAgICAgfVxuICAgICAgcmV0dXJuIGNvbWxpbmtXb3JrZXIuZXhlY3V0ZS5iaW5kKGNvbWxpbmtXb3JrZXIpKC4uLmFyZ3MpXG4gICAgfSxcbiAgICBleGVjdXRlQ29tcG9uZW50OiBhc3luYyAoY29tcG9uZW50OiBhbnkpID0+IHtcbiAgICAgIGlmIChpc1Rlcm1pbmF0ZWQpIHtcbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKFxuICAgICAgICAgIFwiQ2lyY3VpdFdlYldvcmtlciB3YXMgdGVybWluYXRlZCwgY2FuJ3QgZXhlY3V0ZUNvbXBvbmVudFwiLFxuICAgICAgICApXG4gICAgICB9XG5cbiAgICAgIC8vIElmIGl0J3MgYSBmdW5jdGlvbiwgcGFzcyBpdCBhcy1pcyAod2lsbCBiZSBwcm94aWVkIGJ5IENvbWxpbmspXG4gICAgICBpZiAodHlwZW9mIGNvbXBvbmVudCA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICAgIHJldHVybiBjb21saW5rV29ya2VyLmV4ZWN1dGVDb21wb25lbnQuYmluZChjb21saW5rV29ya2VyKShjb21wb25lbnQpXG4gICAgICB9XG5cbiAgICAgIC8vIElmIGl0J3MgYSBSZWFjdCBlbGVtZW50LCBzZXJpYWxpemUgaXQgdG8gYSByZWNvbnN0cnVjdGFibGUgZm9ybWF0XG4gICAgICBpZiAoY29tcG9uZW50ICYmIHR5cGVvZiBjb21wb25lbnQgPT09IFwib2JqZWN0XCIgJiYgY29tcG9uZW50LnR5cGUpIHtcbiAgICAgICAgY29uc3Qgc2VyaWFsaXplZEVsZW1lbnQgPSBzZXJpYWxpemVSZWFjdEVsZW1lbnQoY29tcG9uZW50KVxuICAgICAgICByZXR1cm4gY29tbGlua1dvcmtlci5leGVjdXRlQ29tcG9uZW50LmJpbmQoY29tbGlua1dvcmtlcikoXG4gICAgICAgICAgc2VyaWFsaXplZEVsZW1lbnQsXG4gICAgICAgIClcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGNvbWxpbmtXb3JrZXIuZXhlY3V0ZUNvbXBvbmVudC5iaW5kKGNvbWxpbmtXb3JrZXIpKGNvbXBvbmVudClcbiAgICB9LFxuICAgIGV4ZWN1dGVXaXRoRnNNYXA6IGFzeW5jICguLi5hcmdzKSA9PiB7XG4gICAgICBpZiAoaXNUZXJtaW5hdGVkKSB7XG4gICAgICAgIHRocm93IG5ldyBFcnJvcihcbiAgICAgICAgICBcIkNpcmN1aXRXZWJXb3JrZXIgd2FzIHRlcm1pbmF0ZWQsIGNhbid0IGV4ZWN1dGVXaXRoRnNNYXBcIixcbiAgICAgICAgKVxuICAgICAgfVxuICAgICAgcmV0dXJuIGNvbWxpbmtXb3JrZXIuZXhlY3V0ZVdpdGhGc01hcC5iaW5kKGNvbWxpbmtXb3JrZXIpKC4uLmFyZ3MpXG4gICAgfSxcbiAgICByZW5kZXJVbnRpbFNldHRsZWQ6IGNvbWxpbmtXb3JrZXIucmVuZGVyVW50aWxTZXR0bGVkLmJpbmQoY29tbGlua1dvcmtlciksXG4gICAgZ2V0Q2lyY3VpdEpzb246IGNvbWxpbmtXb3JrZXIuZ2V0Q2lyY3VpdEpzb24uYmluZChjb21saW5rV29ya2VyKSxcbiAgICBvbjogKGV2ZW50OiBzdHJpbmcsIGNhbGxiYWNrOiAoLi4uYXJnczogYW55W10pID0+IHZvaWQpID0+IHtcbiAgICAgIGNvbnN0IHByb3hpZWRDYWxsYmFjayA9IENvbWxpbmsucHJveHkoY2FsbGJhY2spXG4gICAgICBjb21saW5rV29ya2VyLm9uKGV2ZW50IGFzIFJvb3RDaXJjdWl0RXZlbnROYW1lLCBwcm94aWVkQ2FsbGJhY2spXG4gICAgfSxcbiAgICBraWxsOiBhc3luYyAoKSA9PiB7XG4gICAgICBjb21saW5rV29ya2VyW0NvbWxpbmsucmVsZWFzZVByb3h5XSgpXG4gICAgICByYXdXb3JrZXIudGVybWluYXRlKClcbiAgICAgIGlzVGVybWluYXRlZCA9IHRydWVcbiAgICAgIGlmIChnbG9iYWxUaGlzLlRTQ0lSQ1VJVF9HTE9CQUxfQ0lSQ1VJVF9XT1JLRVIgPT09IHdyYXBwZXIpIHtcbiAgICAgICAgZ2xvYmFsVGhpcy5UU0NJUkNVSVRfR0xPQkFMX0NJUkNVSVRfV09SS0VSID0gdW5kZWZpbmVkXG4gICAgICB9XG4gICAgfSxcbiAgfVxuICA7KHdyYXBwZXIgYXMgYW55KS5fX3Jhd1dvcmtlciA9IHJhd1dvcmtlclxuICBnbG9iYWxUaGlzLlRTQ0lSQ1VJVF9HTE9CQUxfQ0lSQ1VJVF9XT1JLRVIgPSB3cmFwcGVyXG4gIHJldHVybiB3cmFwcGVyXG59XG4iLCAiZXhwb3J0IGNvbnN0IHN0cmlwQ29tbWVudHMgPSAoY29kZTogc3RyaW5nKTogc3RyaW5nID0+IHtcbiAgbGV0IG91dCA9IFwiXCJcbiAgbGV0IGkgPSAwXG5cbiAgbGV0IGluU2luZ2xlID0gZmFsc2VcbiAgbGV0IGluRG91YmxlID0gZmFsc2VcbiAgbGV0IGluVGVtcGxhdGUgPSBmYWxzZVxuXG4gIHdoaWxlIChpIDwgY29kZS5sZW5ndGgpIHtcbiAgICBjb25zdCBjaCA9IGNvZGVbaV1cbiAgICBjb25zdCBuZXh0ID0gY29kZVtpICsgMV1cblxuICAgIC8vIEhhbmRsZSBzdHJpbmcvdGVtcGxhdGUgbGl0ZXJhbCBzdGF0ZXMgKHNvIHdlIGRvbid0IHRyZWF0IGNvbW1lbnQgbWFya2VycyBpbnNpZGUgc3RyaW5ncyBhcyBjb21tZW50cylcbiAgICBpZiAoIWluRG91YmxlICYmICFpblRlbXBsYXRlICYmIGNoID09PSBcIidcIiAmJiBjb2RlW2kgLSAxXSAhPT0gXCJcXFxcXCIpIHtcbiAgICAgIGluU2luZ2xlID0gIWluU2luZ2xlXG4gICAgICBvdXQgKz0gY2hcbiAgICAgIGkrK1xuICAgICAgY29udGludWVcbiAgICB9XG4gICAgaWYgKCFpblNpbmdsZSAmJiAhaW5UZW1wbGF0ZSAmJiBjaCA9PT0gJ1wiJyAmJiBjb2RlW2kgLSAxXSAhPT0gXCJcXFxcXCIpIHtcbiAgICAgIGluRG91YmxlID0gIWluRG91YmxlXG4gICAgICBvdXQgKz0gY2hcbiAgICAgIGkrK1xuICAgICAgY29udGludWVcbiAgICB9XG4gICAgaWYgKCFpblNpbmdsZSAmJiAhaW5Eb3VibGUgJiYgY2ggPT09IFwiYFwiICYmIGNvZGVbaSAtIDFdICE9PSBcIlxcXFxcIikge1xuICAgICAgaW5UZW1wbGF0ZSA9ICFpblRlbXBsYXRlXG4gICAgICBvdXQgKz0gY2hcbiAgICAgIGkrK1xuICAgICAgY29udGludWVcbiAgICB9XG5cbiAgICAvLyBJZiB3ZSdyZSBub3QgaW5zaWRlIGEgc3RyaW5nL3RlbXBsYXRlLCByZW1vdmUgY29tbWVudHNcbiAgICBpZiAoIWluU2luZ2xlICYmICFpbkRvdWJsZSAmJiAhaW5UZW1wbGF0ZSkge1xuICAgICAgLy8gTGluZSBjb21tZW50IC8vXG4gICAgICBpZiAoY2ggPT09IFwiL1wiICYmIG5leHQgPT09IFwiL1wiKSB7XG4gICAgICAgIC8vIFJlcGxhY2Ugd2l0aCBzcGFjZXMgdG8ga2VlcCBjb2x1bW4gYWxpZ25tZW50OyBwcmVzZXJ2ZSBuZXdsaW5lXG4gICAgICAgIG91dCArPSBcIiAgXCJcbiAgICAgICAgaSArPSAyXG4gICAgICAgIHdoaWxlIChpIDwgY29kZS5sZW5ndGggJiYgY29kZVtpXSAhPT0gXCJcXG5cIikge1xuICAgICAgICAgIG91dCArPSBcIiBcIlxuICAgICAgICAgIGkrK1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlXG4gICAgICB9XG5cbiAgICAgIC8vIEJsb2NrIGNvbW1lbnQgLyogLi4uICovXG4gICAgICBpZiAoY2ggPT09IFwiL1wiICYmIG5leHQgPT09IFwiKlwiKSB7XG4gICAgICAgIG91dCArPSBcIiAgXCJcbiAgICAgICAgaSArPSAyXG4gICAgICAgIHdoaWxlIChpIDwgY29kZS5sZW5ndGgpIHtcbiAgICAgICAgICBpZiAoY29kZVtpXSA9PT0gXCJcXG5cIikgb3V0ICs9IFwiXFxuXCJcbiAgICAgICAgICBlbHNlIG91dCArPSBcIiBcIlxuICAgICAgICAgIGlmIChjb2RlW2ldID09PSBcIipcIiAmJiBjb2RlW2kgKyAxXSA9PT0gXCIvXCIpIHtcbiAgICAgICAgICAgIG91dCArPSBcIiBcIiAvLyBmb3IgJy8nXG4gICAgICAgICAgICBpICs9IDJcbiAgICAgICAgICAgIGJyZWFrXG4gICAgICAgICAgfVxuICAgICAgICAgIGkrK1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlXG4gICAgICB9XG4gICAgfVxuXG4gICAgb3V0ICs9IGNoXG4gICAgaSsrXG4gIH1cblxuICByZXR1cm4gb3V0XG59XG4iLCAiaW1wb3J0IHsgc3RyaXBDb21tZW50cyB9IGZyb20gXCIuL3N0cmlwLWNvbW1lbnRzXCJcblxuZXhwb3J0IGNvbnN0IGdldEltcG9ydHNGcm9tQ29kZSA9IChjb2RlOiBzdHJpbmcpOiBzdHJpbmdbXSA9PiB7XG4gIGNvbnN0IHN0cmlwcGVkQ29kZSA9IHN0cmlwQ29tbWVudHMoY29kZSlcbiAgLy8gTWF0Y2ggYmFzaWMgaW1wb3J0IHBhdHRlcm5zIGluY2x1ZGluZyBjb21iaW5lZCBkZWZhdWx0IGFuZCBuYW1lc3BhY2UgaW1wb3J0c1xuICAvLyBUaGlzIHJlZ2V4IGhhbmRsZXMgYm90aCByZWd1bGFyIG11bHRpLWxpbmUgY29kZSBhbmQgbWluaWZpZWQgc2luZ2xlLWxpbmUgY29kZVxuICBjb25zdCBpbXBvcnRSZWdleCA9XG4gICAgLyg/Ol58WztcXG5cXHJ9XSlcXHMqaW1wb3J0XFxzKig/Oig/OltcXHckXStcXHMqLFxccyopPyg/OlxcKlxccyphc1xccytbXFx3JF0rfFxce1tefV0rXFx9fFtcXHckXSspXFxzKmZyb21cXHMqKT9bJ1wiXShbXidcIl0rKVsnXCJdL2dtXG4gIGNvbnN0IGltcG9ydHM6IHN0cmluZ1tdID0gW11cbiAgbGV0IG1hdGNoOiBSZWdFeHBFeGVjQXJyYXkgfCBudWxsXG5cbiAgLy8gYmlvbWUtaWdub3JlIGxpbnQvc3VzcGljaW91cy9ub0Fzc2lnbkluRXhwcmVzc2lvbnM6IDxleHBsYW5hdGlvbj5cbiAgd2hpbGUgKChtYXRjaCA9IGltcG9ydFJlZ2V4LmV4ZWMoc3RyaXBwZWRDb2RlKSkgIT09IG51bGwpIHtcbiAgICBjb25zdCBmdWxsTWF0Y2ggPSBtYXRjaFswXVxuICAgIGlmICgvXFxiaW1wb3J0XFxzK3R5cGVcXGIvLnRlc3QoZnVsbE1hdGNoKSkge1xuICAgICAgY29udGludWVcbiAgICB9XG4gICAgaW1wb3J0cy5wdXNoKG1hdGNoWzFdKVxuICB9XG5cbiAgLy8gTWF0Y2ggcmUtZXhwb3J0c1xuICBjb25zdCByZUV4cG9ydFJlZ2V4ID1cbiAgICAvXlxccypleHBvcnRcXHMrKD86dHlwZVxccyspPyg/OlxcKlxccythc1xccytbXFx3JF0rfFxcKnxcXHtbXn1dK1xcfSlcXHMrZnJvbVxccypbJ1wiXSguKz8pWydcIl0vZ21cbiAgbGV0IHJlRXhwb3J0TWF0Y2g6IFJlZ0V4cEV4ZWNBcnJheSB8IG51bGxcbiAgLy8gYmlvbWUtaWdub3JlIGxpbnQvc3VzcGljaW91cy9ub0Fzc2lnbkluRXhwcmVzc2lvbnM6IDxleHBsYW5hdGlvbj5cbiAgd2hpbGUgKChyZUV4cG9ydE1hdGNoID0gcmVFeHBvcnRSZWdleC5leGVjKHN0cmlwcGVkQ29kZSkpICE9PSBudWxsKSB7XG4gICAgY29uc3QgZnVsbE1hdGNoID0gcmVFeHBvcnRNYXRjaFswXVxuICAgIGlmICgvXlxccypleHBvcnRcXHMrdHlwZVxcYi8udGVzdChmdWxsTWF0Y2gpKSB7XG4gICAgICBjb250aW51ZVxuICAgIH1cbiAgICBpbXBvcnRzLnB1c2gocmVFeHBvcnRNYXRjaFsxXSlcbiAgfVxuXG4gIC8vIE1hdGNoIENvbW1vbkpTIHJlcXVpcmUoKSBjYWxsc1xuICBjb25zdCByZXF1aXJlUmVnZXggPSAvXFxicmVxdWlyZVxccypcXChcXHMqWydcIl0oW14nXCJdKylbJ1wiXVxccypcXCkvZ1xuICBsZXQgcmVxdWlyZU1hdGNoOiBSZWdFeHBFeGVjQXJyYXkgfCBudWxsID0gcmVxdWlyZVJlZ2V4LmV4ZWMoc3RyaXBwZWRDb2RlKVxuICB3aGlsZSAocmVxdWlyZU1hdGNoICE9PSBudWxsKSB7XG4gICAgaW1wb3J0cy5wdXNoKHJlcXVpcmVNYXRjaFsxXSlcbiAgICByZXF1aXJlTWF0Y2ggPSByZXF1aXJlUmVnZXguZXhlYyhzdHJpcHBlZENvZGUpXG4gIH1cblxuICByZXR1cm4gaW1wb3J0c1xufVxuIiwgIi8qKlxuICogR2V0IGFsbCBwYXRocyBvZiBhbiBvYmplY3RcbiAqXG4gKiBnZXRPYmplY3RQYXRocyh7IGE6IHsgYjogMiwgYzogeyBkOiAzIH0gfSwgZTogNSB9KVxuICpcbiAqIC8vIE91dHB1dDogWydhLmInLCAnYS5jLmQnLCAnZSddXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRPYmplY3RQYXRocyhcbiAgb2JqOiBSZWNvcmQ8c3RyaW5nLCBhbnk+LFxuICBwcmVmaXggPSBcIlwiLFxuKTogc3RyaW5nW10ge1xuICBjb25zdCBwYXRoczogc3RyaW5nW10gPSBbXVxuXG4gIGZvciAoY29uc3Qga2V5IGluIG9iaikge1xuICAgIGlmICghT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKG9iaiwga2V5KSkge1xuICAgICAgY29udGludWVcbiAgICB9XG5cbiAgICBjb25zdCB2YWx1ZSA9IG9ialtrZXldXG4gICAgY29uc3QgcGF0aCA9IHByZWZpeCA/IGAke3ByZWZpeH0uJHtrZXl9YCA6IGtleVxuXG4gICAgaWYgKHZhbHVlICE9PSBudWxsICYmIHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIiAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkpIHtcbiAgICAgIGNvbnN0IHN1YlBhdGhzID0gZ2V0T2JqZWN0UGF0aHModmFsdWUsIHBhdGgpXG4gICAgICBwYXRocy5wdXNoKC4uLnN1YlBhdGhzKVxuICAgIH0gZWxzZSB7XG4gICAgICBwYXRocy5wdXNoKHBhdGgpXG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHBhdGhzXG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRWYWx1ZUF0UGF0aChvYmo6IFJlY29yZDxzdHJpbmcsIGFueT4sIHBhdGg6IHN0cmluZyk6IGFueSB7XG4gIGNvbnN0IGtleXMgPSBwYXRoLnNwbGl0KFwiLlwiKVxuICBsZXQgY3VycmVudCA9IG9ialxuICBmb3IgKGNvbnN0IGtleSBvZiBrZXlzKSB7XG4gICAgY3VycmVudCA9IGN1cnJlbnRba2V5XVxuICB9XG4gIHJldHVybiBjdXJyZW50XG59XG4vKipcbiAqIFNldCBhIHZhbHVlIGF0IGEgcGF0aCBpbiBhbiBvYmplY3RcbiAqXG4gKiBzZXRWYWx1ZUF0UGF0aCh7IGE6IHsgYjogMiB9IH0sIFwiYS5jLmRcIiwgNSlcbiAqXG4gKiAvLyBPdXRwdXQ6IHsgYTogeyBiOiAyLCBjOiB7IGQ6IDUgfSB9IH1cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFZhbHVlQXRQYXRoKFxuICBvYmo6IFJlY29yZDxzdHJpbmcsIGFueT4sXG4gIHBhdGg6IHN0cmluZyxcbiAgdmFsdWU6IGFueSxcbikge1xuICBjb25zdCBrZXlzID0gcGF0aC5zcGxpdChcIi5cIilcbiAgbGV0IGN1cnJlbnQgPSBvYmpcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3Qga2V5ID0ga2V5c1tpXVxuXG4gICAgLy8gSWYgd2UncmUgYXQgdGhlIGxhc3Qga2V5LCBzZXQgdGhlIHZhbHVlLlxuICAgIGlmIChpID09PSBrZXlzLmxlbmd0aCAtIDEpIHtcbiAgICAgIGN1cnJlbnRba2V5XSA9IHZhbHVlXG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIElmIHRoZSBrZXkgZG9lc24ndCBleGlzdCBvciBpcyBub3QgYW4gb2JqZWN0IChhdm9pZCBvdmVyd3JpdGluZyBhcnJheXMpLCBjcmVhdGUgYSBuZXcgb2JqZWN0XG4gICAgICBpZiAoXG4gICAgICAgICFPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoY3VycmVudCwga2V5KSB8fFxuICAgICAgICB0eXBlb2YgY3VycmVudFtrZXldICE9PSBcIm9iamVjdFwiIHx8XG4gICAgICAgIGN1cnJlbnRba2V5XSA9PT0gbnVsbCB8fFxuICAgICAgICBBcnJheS5pc0FycmF5KGN1cnJlbnRba2V5XSlcbiAgICAgICkge1xuICAgICAgICBjdXJyZW50W2tleV0gPSB7fVxuICAgICAgfVxuICAgICAgY3VycmVudCA9IGN1cnJlbnRba2V5XVxuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUFBLFlBQVksYUFBYTs7O0FDQWxCLElBQU0sZ0JBQWdCLENBQUMsU0FBeUI7QUFDckQsTUFBSSxNQUFNO0FBQ1YsTUFBSSxJQUFJO0FBRVIsTUFBSSxXQUFXO0FBQ2YsTUFBSSxXQUFXO0FBQ2YsTUFBSSxhQUFhO0FBRWpCLFNBQU8sSUFBSSxLQUFLLFFBQVE7QUFDdEIsVUFBTSxLQUFLLEtBQUssQ0FBQztBQUNqQixVQUFNLE9BQU8sS0FBSyxJQUFJLENBQUM7QUFHdkIsUUFBSSxDQUFDLFlBQVksQ0FBQyxjQUFjLE9BQU8sT0FBTyxLQUFLLElBQUksQ0FBQyxNQUFNLE1BQU07QUFDbEUsaUJBQVcsQ0FBQztBQUNaLGFBQU87QUFDUDtBQUNBO0FBQUEsSUFDRjtBQUNBLFFBQUksQ0FBQyxZQUFZLENBQUMsY0FBYyxPQUFPLE9BQU8sS0FBSyxJQUFJLENBQUMsTUFBTSxNQUFNO0FBQ2xFLGlCQUFXLENBQUM7QUFDWixhQUFPO0FBQ1A7QUFDQTtBQUFBLElBQ0Y7QUFDQSxRQUFJLENBQUMsWUFBWSxDQUFDLFlBQVksT0FBTyxPQUFPLEtBQUssSUFBSSxDQUFDLE1BQU0sTUFBTTtBQUNoRSxtQkFBYSxDQUFDO0FBQ2QsYUFBTztBQUNQO0FBQ0E7QUFBQSxJQUNGO0FBR0EsUUFBSSxDQUFDLFlBQVksQ0FBQyxZQUFZLENBQUMsWUFBWTtBQUV6QyxVQUFJLE9BQU8sT0FBTyxTQUFTLEtBQUs7QUFFOUIsZUFBTztBQUNQLGFBQUs7QUFDTCxlQUFPLElBQUksS0FBSyxVQUFVLEtBQUssQ0FBQyxNQUFNLE1BQU07QUFDMUMsaUJBQU87QUFDUDtBQUFBLFFBQ0Y7QUFDQTtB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