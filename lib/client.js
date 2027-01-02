window.__ModuleLoader__.load({id:"@davidli/dsh-lhg-btw",factory:(require)=>{const module={exports:{}};const exports=module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply5,
  inject: () => inject3
});
module.exports = __toCommonJS(index_exports);

// src/annotations/client.jsx
var import_react = __toESM(require("react"), 1);
var import_react_dom = require("react-dom");

// src/locales.ts
var NS = "michengai.btw";
var zh = {
  "annotations.annotate": "\u6279\u6CE8",
  "theme.switch": "\u5207\u6362\u5916\u89C2\uFF1A{theme}",
  "theme.light": "\u6D45\u8272",
  "theme.dark": "\u6DF1\u8272",
  "theme.system": "\u8DDF\u968F\u7CFB\u7EDF",
  "effort.up": "\u63D0\u9AD8\u601D\u8003\u5F3A\u5EA6",
  "effort.down": "\u964D\u4F4E\u601D\u8003\u5F3A\u5EA6"
};
var en = {
  "annotations.annotate": "Annotate",
  "theme.switch": "Switch appearance: {theme}",
  "theme.light": "Light",
  "theme.dark": "Dark",
  "theme.system": "System",
  "effort.up": "Increase reasoning effort",
  "effort.down": "Decrease reasoning effort"
};

// src/annotations/core.js
var SOURCE = "dsh-codex-annotations";
var STORAGE_PREFIX = `${SOURCE}:v1:`;
var HEADER = /\[DSH_ANNOTATIONS_V1:(\d+):([a-zA-Z0-9-]+)\]\n/g;
var FOOTER = "\n[/DSH_ANNOTATIONS_V1]";
var uid = () => globalThis.crypto.randomUUID();
var copy = (value) => JSON.parse(JSON.stringify(value));
function encodePayload(payload) {
  const json = JSON.stringify(payload);
  return `[DSH_ANNOTATIONS_V1:${json.length}:${payload.id}]
${json}${FOOTER}`;
}
function validPayload(p, id) {
  return p?.version === 1 && p.id === id && typeof p.sessionId === "string" && typeof p.ref === "string" && Array.isArray(p.annotations) && p.annotations.length > 0 && p.annotations.every((a) => typeof a.id === "string" && Number.isInteger(a.number) && typeof a.nodeKey === "string" && typeof a.quote === "string" && a.quote.length > 0 && typeof a.comment === "string" && Number.isInteger(a.revision) && Number.isInteger(a.start) && Number.isInteger(a.end));
}
function replacePayloads(text, render) {
  const payloads = [];
  let visible = "", cursor = 0;
  const pattern = new RegExp(HEADER.source, "g");
  for (let match; match = pattern.exec(text); ) {
    const start = pattern.lastIndex, end = start + Number(match[1]);
    if (text.slice(end, end + FOOTER.length) !== FOOTER) continue;
    let payload;
    try {
      payload = JSON.parse(text.slice(start, end));
    } catch {
      continue;
    }
    if (!validPayload(payload, match[2])) continue;
    visible += text.slice(cursor, match.index) + render(payload);
    cursor = end + FOOTER.length;
    pattern.lastIndex = cursor;
    payloads.push(payload);
  }
  return { text: visible + text.slice(cursor), payloads };
}
function decodeText(text) {
  return replacePayloads(text, () => "");
}
function submissionText(text) {
  const decoded = decodeText(text);
  if (!decoded.payloads.length) return text;
  const count = decoded.payloads.reduce((total, payload) => total + payload.annotations.length, 0);
  return `${count} \u6761\u6CE8\u91CA${decoded.text.trim() ? "\n" + decoded.text : ""}`;
}
function empty(sessionId) {
  return { version: 1, sessionId, ref: uid(), annotations: [], flights: {} };
}
var AnnotationStore = class {
  constructor(storage, sessionId) {
    this.storage = storage;
    this.sessionId = sessionId;
    this.key = STORAGE_PREFIX + encodeURIComponent(sessionId);
    this.listeners = /* @__PURE__ */ new Set();
    this.view = this.read() ?? empty(sessionId);
  }
  read() {
    const raw = this.storage.getItem(this.key);
    if (raw === null) return null;
    const data = JSON.parse(raw);
    if (data.version !== 1 || data.sessionId !== this.sessionId || !Array.isArray(data.annotations))
      throw new Error("\u6279\u6CE8\u5B58\u50A8\u683C\u5F0F\u65E0\u6CD5\u8BC6\u522B\uFF0C\u539F\u59CB\u8BB0\u5F55\u5DF2\u4FDD\u7559\u3002");
    return data;
  }
  getSnapshot = () => this.view;
  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  reload() {
    this.view = this.read() ?? empty(this.sessionId);
    for (const listener of this.listeners) listener();
  }
  change(fn) {
    const next = copy(this.read() ?? this.view);
    const result = fn(next);
    this.storage.setItem(this.key, JSON.stringify(next));
    this.view = next;
    for (const listener of this.listeners) listener();
    return result;
  }
  add(selector, reservedNumbers = []) {
    if (!selector.quote) throw new Error("\u8BF7\u5148\u9009\u62E9\u539F\u6587\u3002");
    return this.change((state) => {
      const used = /* @__PURE__ */ new Set([...reservedNumbers, ...state.annotations.map((a) => a.number)]);
      let number = 1;
      while (used.has(number)) number++;
      const note = {
        ...selector,
        id: uid(),
        number,
        comment: "",
        selected: true,
        status: "pending",
        revision: 1
      };
      state.annotations.push(note);
      return note;
    });
  }
  edit(id, fields) {
    return this.change((state) => {
      const note = state.annotations.find((a) => a.id === id);
      if (!note) throw new Error("\u8FD9\u6761\u6279\u6CE8\u5DF2\u88AB\u5220\u9664\u3002");
      if (note.status === "sent") throw new Error("\u5DF2\u53D1\u9001\u7684\u6279\u6CE8\u4E0D\u80FD\u4FEE\u6539\uFF1B\u53EF\u4EE5\u91CD\u65B0\u9009\u62E9\u539F\u6587\u6DFB\u52A0\u6279\u6CE8\u3002");
      for (const key of ["comment", "selected"]) if (key in fields) note[key] = fields[key];
      note.revision++;
      return note;
    });
  }
  remove(id) {
    this.change((state) => {
      state.annotations = state.annotations.filter((a) => a.id !== id);
    });
  }
  clearPending() {
    this.change((state) => {
      state.annotations = state.annotations.filter((a) => a.status !== "pending");
      state.ref = uid();
    });
  }
  selected() {
    return this.view.annotations.filter((a) => a.status === "pending" && a.selected);
  }
  prepare(ref) {
    return this.change((state) => {
      if (ref !== state.ref) throw new Error("\u8BE5\u6279\u6CE8\u5F15\u7528\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u539F\u6587\u6DFB\u52A0\u6279\u6CE8\u3002");
      const annotations = state.annotations.filter((a) => a.status === "pending" && a.selected);
      if (!annotations.length) throw new Error("\u6CA1\u6709\u52FE\u9009\u5F85\u53D1\u9001\u7684\u6279\u6CE8\u3002");
      const payload = {
        version: 1,
        id: uid(),
        sessionId: this.sessionId,
        ref,
        annotations: annotations.map(({ selected, status, ...a }) => a)
      };
      state.flights[payload.id] = payload;
      return payload;
    });
  }
  acknowledge(payload) {
    const saved = this.view.flights[payload.id];
    if (!saved || JSON.stringify(saved) !== JSON.stringify(payload)) return false;
    this.change((state) => {
      for (const sent of payload.annotations) {
        const note = state.annotations.find((a) => a.id === sent.id);
        if (note?.revision === sent.revision) {
          note.status = "sent";
          note.selected = false;
        }
      }
      delete state.flights[payload.id];
      if (!state.annotations.some((a) => a.status === "pending")) state.ref = uid();
    });
    return true;
  }
};
function locateQuote(text, note) {
  const matchesContext = (start) => (!note.prefix || text.slice(Math.max(0, start - note.prefix.length), start) === note.prefix) && (!note.suffix || text.slice(start + note.quote.length, start + note.quote.length + note.suffix.length) === note.suffix);
  if (text.slice(note.start, note.end) === note.quote && matchesContext(note.start))
    return { start: note.start, end: note.end };
  const hits = [];
  for (let at = text.indexOf(note.quote); at !== -1; at = text.indexOf(note.quote, at + 1)) hits.push(at);
  const contextual = hits.filter(matchesContext);
  const match = contextual.length === 1 ? contextual[0] : hits.length === 1 ? hits[0] : void 0;
  return match === void 0 ? null : { start: match, end: match + note.quote.length };
}

// src/annotations/citations.js
var CITATION_PREFIX = "https://dsh-annotations.invalid/";
var CITATION_SELECTOR = `a[href^="${CITATION_PREFIX}"]`;
function citationNumber(href) {
  const match = /^https:\/\/dsh-annotations\.invalid\/([1-9]\d*)$/.exec(href);
  const number = match ? Number(match[1]) : NaN;
  return Number.isSafeInteger(number) ? number : null;
}
function resolveCitation(nodes, replyKey, number) {
  const entries = [...nodes], reply = entries.find((node) => String(node.key) === String(replyKey));
  if (!reply) return null;
  let found = null, ambiguous = false;
  for (const node of entries) {
    if (node.anchorSeq >= reply.anchorSeq) continue;
    if (node.kind !== "user" && node.kind !== "steering") continue;
    for (const block of node.data.content ?? []) {
      if (block.type !== "text") continue;
      for (const payload of decodeText(block.text).payloads) for (const note of payload.annotations) {
        if (note.number !== number) continue;
        if (found && found.id !== note.id) ambiguous = true;
        found = { ...note, status: "sent" };
      }
    }
  }
  return ambiguous ? null : found;
}

// src/annotations/runtime.js
function createRuntime(ctx) {
  const faces = /* @__PURE__ */ new Map();
  const releases = [];
  const faceFor = (sessionId) => {
    if (faces.has(sessionId)) return faces.get(sessionId);
    const binding = ctx.sessions.binding(sessionId);
    if (!binding) return null;
    let store, storageError;
    try {
      store = new AnnotationStore(localStorage, String(sessionId));
    } catch (error) {
      storageError = error;
      store = new AnnotationStore({ getItem: () => null, setItem: () => {
        throw storageError;
      } }, String(sessionId));
    }
    const input = ctx.conversation.input.for(binding.ctx);
    const session = binding.session, begin = session.beginSubmission;
    const descriptor = Object.getOwnPropertyDescriptor(session, "beginSubmission");
    function presentSubmission(options) {
      const text = submissionText(options.text);
      return begin.call(this, text === options.text ? options : { ...options, text });
    }
    if (typeof begin === "function") session.beginSubmission = presentSubmission;
    const restoreSubmission = () => {
      if (session.beginSubmission !== presentSubmission) return;
      if (descriptor) Object.defineProperty(session, "beginSubmission", descriptor);
      else delete session.beginSubmission;
    };
    releases.push(restoreSubmission);
    const listeners = /* @__PURE__ */ new Set();
    let notice = "";
    const report = (error) => {
      if (error instanceof Error) console.error("[dsh-codex-annotations]", error.stack);
      notice = error instanceof Error ? error.message : String(error);
      for (const fn of listeners) fn();
    };
    const run = (fn) => {
      try {
        return fn();
      } catch (error) {
        report(error);
        return false;
      }
    };
    const editable = () => !["submitting", "adjudicating"].includes(input.state.getSnapshot().phase);
    const token = () => `@\u6279\u6CE8-${store.getSnapshot().ref}`;
    const detectOffset = (clip, state) => clip - state.occurrences.filter((o) => o.offset < clip).reduce((n, o) => n + o.length - 1, 0);
    const ensure = (force = false) => {
      if (!editable()) throw new Error("\u8F93\u5165\u6846\u6B63\u5728\u53D1\u9001\uFF0C\u6279\u6CE8\u5DF2\u6682\u5B58\uFF0C\u7A0D\u540E\u53EF\u9644\u52A0\u3002");
      const state = input.state.getSnapshot(), ref = store.getSnapshot().ref;
      if (state.occurrences.some((o) => o.source === SOURCE && o.ref === ref)) return true;
      if (!store.selected().length) return false;
      const at = state.draft.indexOf(token());
      if (at < 0 && !force) return false;
      const start = at < 0 ? 0 : detectOffset(at, state);
      const accepted = binding.ctx.bail(binding.ctx, "slash/input-insert-reference", {
        reference: { source: SOURCE, ref, label: "\u6279\u6CE8", clipboardText: token() },
        span: { start, end: at < 0 ? start : start + token().length, draftRev: state.draftRev }
      }) === true;
      if (!accepted) throw new Error("\u539F\u751F\u8F93\u5165\u6846\u672A\u63A5\u53D7\u6279\u6CE8\u5F15\u7528\uFF0C\u8BF7\u91CD\u8BD5\u6DFB\u52A0\u6279\u6CE8\u3002");
      return true;
    };
    const detach = () => {
      if (!editable()) throw new Error("\u8BF7\u7B49\u5F85\u5F53\u524D\u53D1\u9001\u5B8C\u6210\u540E\u518D\u4FEE\u6539\u6279\u6CE8\u3002");
      for (const own of [...input.state.getSnapshot().occurrences].filter((o) => o.source === SOURCE).reverse()) {
        const state = input.state.getSnapshot(), start = detectOffset(own.offset, state);
        binding.ctx.bail(binding.ctx, "slash/input-insert-text", { text: "", span: { start, end: start + 1, draftRev: state.draftRev } });
      }
    };
    const face = {
      sessionId: String(sessionId),
      store,
      input,
      editable,
      run,
      report,
      notice: { subscribe: (fn) => {
        listeners.add(fn);
        return () => listeners.delete(fn);
      }, getSnapshot: () => notice },
      dismiss: () => report(""),
      add: (selector) => run(() => {
        const numbers = [];
        for (const node of chat.getSnapshot()?.nodes.values() ?? []) {
          if (node.kind !== "user" && node.kind !== "steering") continue;
          for (const block of node.data.content ?? []) if (block.type === "text")
            for (const payload of decodeText(block.text).payloads)
              numbers.push(...payload.annotations.map((note2) => note2.number));
        }
        const note = store.add(selector, numbers);
        ensure(true);
        return note;
      }),
      edit: (id, fields) => run(() => {
        if (!editable()) throw new Error("\u8BF7\u7B49\u5F85\u53D1\u9001\u5B8C\u6210\u540E\u518D\u7F16\u8F91\u6279\u6CE8\u3002");
        store.edit(id, fields);
        if (fields.selected) ensure(true);
        if (!store.selected().length) detach();
      }),
      remove: (id) => run(() => {
        if (!editable()) throw new Error("\u8BF7\u7B49\u5F85\u53D1\u9001\u5B8C\u6210\u540E\u518D\u5220\u9664\u6279\u6CE8\u3002");
        store.remove(id);
        if (!store.selected().length) detach();
      }),
      clear: () => run(() => {
        if (!editable()) throw new Error("\u8BF7\u7B49\u5F85\u53D1\u9001\u5B8C\u6210\u540E\u518D\u5220\u9664\u6279\u6CE8\u3002");
        store.clearPending();
        detach();
      }),
      locate: (note) => {
        const mounted = [...document.querySelectorAll("[data-dca-node-key]")].some((el) => el.dataset.dcaSession === String(sessionId) && el.dataset.dcaNodeKey === note.nodeKey);
        if (!mounted) {
          report("\u6279\u6CE8\u539F\u6587\u5F53\u524D\u672A\u663E\u793A\uFF0C\u8BF7\u5C55\u5F00\u5BF9\u5E94\u7684\u5386\u53F2\u56DE\u590D\u540E\u91CD\u8BD5\u3002");
          return;
        }
        window.dispatchEvent(new CustomEvent("dca:locate", { detail: { sessionId: String(sessionId), note } }));
      },
      reference: (number, replyKey) => resolveCitation(chat.getSnapshot()?.nodes.values() ?? [], replyKey, number),
      cite: (number, replyKey) => {
        const note = face.reference(number, replyKey);
        if (!note) {
          report(`\u627E\u4E0D\u5230\u6B64\u56DE\u590D\u5BF9\u5E94\u7684\u6279\u6CE8 ${number}\u3002`);
          return;
        }
        face.locate(note);
      }
    };
    faces.set(sessionId, face);
    let repairing = false;
    const repair = () => {
      if (repairing) return;
      repairing = true;
      try {
        if (input.state.getSnapshot().draft.includes(token())) run(() => ensure());
      } finally {
        repairing = false;
      }
    };
    const chat = ctx.uiConversation.binding(binding).target("chat");
    const inbox = binding.session.projections.faceOf("inbox");
    const reconcile = () => run(() => {
      const accepted = [];
      for (const node of chat.getSnapshot()?.nodes.values() ?? []) {
        if (node.kind !== "user" && node.kind !== "steering") continue;
        accepted.push(node.data);
      }
      accepted.push(...inbox.getSnapshot()?.["next-turn"] ?? []);
      for (const message of accepted) {
        for (const block of message.content ?? []) if (block.type === "text") {
          for (const payload of decodeText(block.text).payloads) store.acknowledge(payload);
        }
      }
    });
    let disposed = false;
    const offInput = input.state.subscribe(() => queueMicrotask(() => {
      if (!disposed) repair();
    }));
    const offChat = chat.subscribe(() => queueMicrotask(() => {
      if (!disposed) reconcile();
    }));
    const offInbox = inbox.subscribe(() => queueMicrotask(() => {
      if (!disposed) reconcile();
    }));
    releases.push(offInput, offChat, offInbox);
    releases.push(() => {
      disposed = true;
    });
    binding.ctx.effect(() => () => {
      disposed = true;
      offInput();
      offChat();
      offInbox();
      restoreSubmission();
      faces.delete(sessionId);
    });
    if (storageError) report(storageError);
    queueMicrotask(() => {
      reconcile();
      if (store.selected().length) run(() => ensure(true));
      repair();
    });
    return face;
  };
  const source = {
    name: SOURCE,
    trigger: "@",
    label: "\u539F\u6587\u6279\u6CE8",
    candidates: async () => [],
    onPick: () => {
      throw new Error("\u8BF7\u4ECE\u52A9\u624B\u56DE\u590D\u9009\u62E9\u539F\u6587\u6DFB\u52A0\u6279\u6CE8\u3002");
    },
    codec: { serialize: async (ref, signal) => {
      if (signal.aborted) throw new Error("\u53D1\u9001\u5DF2\u53D6\u6D88\uFF0C\u6279\u6CE8\u4FDD\u7559\u3002");
      const face = [...faces.values()].find((f) => f.store.getSnapshot().ref === ref);
      if (!face) throw new Error("\u627E\u4E0D\u5230\u6279\u6CE8\u5F15\u7528\u6240\u5C5E\u4F1A\u8BDD\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u539F\u6587\u6DFB\u52A0\u6279\u6CE8\u3002");
      return encodePayload(face.store.prepare(ref));
    } },
    openReference: (session, reference) => {
      const face = faces.get(session.sessionId);
      if (!face || reference.ref !== face.store.getSnapshot().ref) return false;
      window.dispatchEvent(new CustomEvent("dca:open-list", { detail: face.sessionId }));
      return true;
    }
  };
  const storageChanged = (event) => {
    if (!event.key?.startsWith(STORAGE_PREFIX)) return;
    for (const face of faces.values()) if (face.store.key === event.key) face.run(() => face.store.reload());
  };
  window.addEventListener("storage", storageChanged);
  return { faceFor, source, dispose: () => {
    for (const release of releases.reverse()) release();
    window.removeEventListener("storage", storageChanged);
    faces.clear();
  } };
}

// src/annotations/ranges.js
var OMIT = 'button,textarea,input,select,[aria-hidden="true"],[data-dca-ui]';
var BLOCK = "p,li,pre,h1,h2,h3,h4,h5,h6,td,th,blockquote";
function textIndex(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode(node) {
    return node.parentElement?.closest(OMIT) || !node.data.length ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
  } });
  const nodes = [];
  let text = "", previousBlock;
  for (let node; node = walker.nextNode(); ) {
    const block = node.parentElement.closest(BLOCK);
    if (nodes.length && block && previousBlock && block !== previousBlock) {
      const sameRow = block.closest("tr") && block.closest("tr") === previousBlock.closest("tr");
      text += sameRow ? "	" : "\n";
    }
    nodes.push({ node, start: text.length, end: text.length + node.length });
    text += node.data;
    previousBlock = block;
  }
  return { text, nodes };
}
function capture(root, range, nodeKey) {
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer) || range.collapsed) return null;
  const index = textIndex(root);
  const intersect = index.nodes.filter((n) => range.intersectsNode(n.node));
  if (!intersect.length) return null;
  const first = intersect[0], last = intersect.at(-1);
  const start = first.start + (range.startContainer === first.node ? range.startOffset : 0);
  const end = last.start + (range.endContainer === last.node ? range.endOffset : last.node.length);
  const quote = index.text.slice(start, end);
  if (!quote.trim()) return null;
  return { nodeKey, start, end, quote, prefix: index.text.slice(Math.max(0, start - 40), start), suffix: index.text.slice(end, end + 40) };
}
function restoreRange(root, note) {
  const index = textIndex(root), found = locateQuote(index.text, note);
  if (!found) return null;
  const first = index.nodes.find((n) => n.end > found.start);
  const last = [...index.nodes].reverse().find((n) => n.start < found.end);
  if (!first || !last) return null;
  const range = document.createRange();
  range.setStart(first.node, Math.max(0, found.start - first.start));
  range.setEnd(last.node, Math.min(last.node.length, found.end - last.start));
  return range;
}

// src/annotations/navigation.js
function readingViewport(root) {
  let scroll = root.closest("[data-conversation-scroll]");
  if (!scroll) for (let el = root.parentElement; el; el = el.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) {
      scroll = el;
      break;
    }
  }
  scroll ??= document.scrollingElement;
  const pane = scroll === document.scrollingElement ? { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight } : scroll.getBoundingClientRect();
  const area = {
    scroll,
    left: Math.max(12, pane.left + 12),
    right: Math.min(window.innerWidth - 12, pane.right - 12),
    top: Math.max(12, pane.top + 12),
    bottom: Math.min(window.innerHeight - 12, pane.bottom - 12)
  };
  const composer = root.closest("[data-conversation-content]")?.querySelector("[data-composer-seat]");
  if (composer) {
    const rect = composer.getBoundingClientRect();
    if (rect.height && rect.right > area.left && rect.left < area.right && rect.bottom > area.top && rect.top < area.bottom)
      area.bottom = Math.max(area.top, rect.top - 12);
  }
  return area;
}
function revealQuote(root, range, { spaceAbove = 36, center = true, behavior = "instant" } = {}) {
  if (!range) return;
  const area = readingViewport(root), rect = range.getBoundingClientRect();
  const first = [...range.getClientRects()].find((r) => r.width && r.height);
  if (!first) return;
  const available = Math.max(first.height, area.bottom - area.top - spaceAbove);
  const height = Math.min(rect.height, available);
  if (!center && first.top >= area.top + spaceAbove && first.top + height <= area.bottom) return;
  const top = area.top + spaceAbove + Math.max(0, (available - height) / 2);
  area.scroll.scrollBy({ top: first.top - top, behavior });
}

// src/annotations/styles.css?inline
var styles_default = '.dca-source { position:relative; }\n.dca-source a[href^="https://dsh-annotations.invalid/"] { display:inline;vertical-align:baseline;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;color:light-dark(#3a83f7,#63a8f8);font:inherit;line-height:inherit;text-decoration:none;text-underline-offset:2px;cursor:pointer; }\n.dca-source a[href^="https://dsh-annotations.invalid/"]>svg { display:none; }\n.dca-source a[href^="https://dsh-annotations.invalid/"]:hover { text-decoration-line:underline;text-decoration-style:dashed;text-decoration-thickness:.5px; }\n.dca-source a[href^="https://dsh-annotations.invalid/"]:focus-visible { outline:2px solid var(--dsw-alias-state-business-primary,#3a83f7);outline-offset:2px; }\n.dca-float.dca-citation-preview { display:flex;flex-direction:column;gap:8px;width:max-content;max-width:min(448px,calc(100vw - 24px));max-height:min(320px,calc(100vh - 24px));overflow-y:auto;padding:12px;border-radius:12px;font-size:14px;line-height:20px; }\n.dca-citation-label { font-size:12px;line-height:16px;font-weight:500;color:var(--dsw-alias-label-tertiary,light-dark(#8f8f8f,#afafaf)); }\n.dca-citation-text { margin-top:2px;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text; }\n.dca-citation-code { margin:2px 0 0;max-height:192px;overflow:auto;border-radius:8px;padding:8px 12px;background:var(--dsw-alias-bg-layer-2,light-dark(#f3f4f5,#26272a));color:inherit;font-family:monospace;font-size:12px;line-height:16px;white-space:pre;user-select:text; }\n.dca-source>[data-dca-content] { isolation:isolate; }\n.dca-source [data-dca-content]::selection,.dca-source [data-dca-content] ::selection { background:#c3dcfd; }\n.dca-layer { position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:2; }\n.dca-highlight { position:absolute;pointer-events:none;overflow:visible;fill:rgba(57,160,255,.48);stroke:none; }\n.dca-marker { corner-shape:round;position:absolute;pointer-events:auto;border:0;background:var(--dsw-alias-state-business-primary,#3a83f7);color:#fff;width:27px;height:27px;border-radius:50% 50% 50% 3px;font-family:inherit;font-size:12px;font-weight:600;line-height:27px;box-shadow:none;cursor:pointer;padding:0;display:grid;place-items:center; }\n.dca-marker:hover,.dca-marker:focus-visible { filter:brightness(.95);outline:2px solid color-mix(in srgb,var(--dsw-alias-state-business-primary,#3a83f7) 45%,transparent);outline-offset:2px; }\n.dca-float { corner-shape:round;box-sizing:border-box;position:fixed;z-index:10000;color:var(--dsw-alias-label-primary,#232323);background:var(--dsw-alias-button-floating-fill,#fff);--dsw-elevation-stroke-color:var(--dsw-alias-border-l3,#e8e8e8);box-shadow:var(--dsw-elevation-panel,0 2px 8px #0000000d);border:0;font-family:inherit;font-size:13px;line-height:18px;max-width:calc(100vw - 24px); }\n/* Match SidechatSelectionAction even when the sidechat module is disabled. */\n.dca-selection-action { padding:5px 10px;border:0;border-inline-start:.5px solid var(--dsw-alias-border-l3);border-radius:0;background:transparent;color:var(--dsw-alias-label-primary);font:var(--dsw-font-xs-13);white-space:nowrap;cursor:pointer; }\n.dca-selection-action:focus-visible { background:var(--dsw-alias-button-floating-hover); }\n@media (hover:hover) { .dca-selection-action:hover { background:var(--dsw-alias-button-floating-hover); } }\n.dca-editor { width:min(296px,calc(100vw - 24px));padding:11px 16px;border:1px solid var(--dsw-alias-border-l3,#e6e6e6);border-radius:24px;box-shadow:0 1px 2px #0000000d; }\n.dca-editor-compact { height:46px;display:flex;align-items:center; }\n.dca-editor-expanded { padding:12px;display:flex;flex-direction:column;gap:10px;min-height:86px;border-radius:24px; }\n.dca-editor textarea { flex:1;min-width:0;resize:none;background:transparent;border:0;outline:0;color:inherit;padding:0;margin:0;font-family:inherit;font-size:14px;line-height:22px;max-height:180px; }\n.dca-editor-expanded textarea { width:100%;box-sizing:border-box;flex:none;display:block;padding:0 4px; }\n.dca-editor textarea::placeholder { color:var(--dsw-alias-label-caption,#c5c5c5); }\n.dca-editor-actions { width:100%;display:flex;align-items:center;gap:6px; }\n.dca-editor-spacer { flex:1; }\n.dca-editor-actions .dca-delete { width:22px;height:28px;color:var(--dsw-alias-label-primary,#232323); }\n.dca-editor-actions .dca-delete svg { width:16px;height:16px; }\n.dca-editor-actions .dca-cancel,.dca-editor-actions .dca-save { corner-shape:round;height:28px;padding:0 8px;font-family:inherit;font-size:13px;line-height:20px;font-weight:600;border-radius:999px;cursor:pointer; }\n.dca-cancel { border:1px solid var(--dsw-alias-border-l3,#e6e6e6);background:transparent;color:var(--dsw-alias-label-primary,#232323); }\n.dca-save { border:1px solid var(--dsw-alias-label-primary,#1b1c1d);background:var(--dsw-alias-label-primary,#1b1c1d);color:var(--dsw-alias-button-floating-fill,#fff); }\n.dca-icon { flex:none;width:24px;height:24px;padding:0;border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:var(--dsw-alias-label-secondary,#777);background:transparent; }\n.dca-icon:hover { background:var(--dsw-alias-interactive-bg-hover-solid,#f4f5f7);color:var(--dsw-alias-label-primary,#232323); }.dca-icon svg { width:16px;height:16px; }.dca-icon.dca-confirm { width:22px;height:22px; }\n.dca-dock { box-sizing:border-box;display:flex;flex-direction:column;align-items:flex-start;gap:6px;width:100%;padding:12px 14px 0; }\n.dca-batch-chip { corner-shape:round;box-sizing:border-box;position:relative;min-width:89px;width:max-content;height:32px;display:inline-flex;align-items:center;border:1px solid var(--dsw-alias-border-l3,#e8e8e8);border-radius:11px;padding:0 11px 0 9px;background:var(--dsw-alias-button-floating-fill,#fff);color:var(--dsw-alias-label-primary,#232323);font-family:inherit; }\n.dca-batch-open { display:inline-flex;align-items:center;gap:6px;min-width:0;border:0;background:transparent;color:inherit;font-family:inherit;font-size:12px;font-weight:600;line-height:20px;padding:0;cursor:pointer;height:30px; }\n.dca-batch-open>svg { width:11px;height:11px;color:var(--dsw-alias-label-tertiary,#8e8e8e); }\n.dca-batch-open { flex:1; }.dca-batch-open>svg { flex:none; }.dca-batch-open>span { white-space:nowrap; }\n.dca-chip-remove { corner-shape:round;box-sizing:border-box;position:absolute;right:5px;top:5px;width:20px;height:20px;display:grid;place-items:center;border:1px solid var(--dsw-alias-border-l3,#e8e8e8);border-radius:50%;padding:0;background:var(--dsw-alias-button-floating-fill,#fff);color:inherit;cursor:pointer;opacity:0;pointer-events:none; }.dca-chip-remove svg { width:14px;height:14px; }\n.dca-batch-chip:is(:hover,:focus-within) .dca-chip-remove { opacity:1;pointer-events:auto; }\n.dca-batch-chip:has(.dca-chip-remove):is(:hover,:focus-within) .dca-batch-open>span { mask-image:linear-gradient(to right,#000 calc(100% - 23px),transparent calc(100% - 5px)); }\n.dca-batch-open:focus-visible,.dca-chip-remove:focus-visible { outline:2px solid var(--dsw-alias-state-business-primary,#3a83f7);outline-offset:2px; }\n.dca-annotations { width:min(384px,calc(100vw - 24px));border:1px solid var(--dsw-alias-border-l3,#e8e8e8);border-radius:14px;padding:13px;box-shadow:0 3px 8px #0000000a;max-height:65vh;overflow:auto; }\n.dca-annotation { display:grid;grid-template-columns:14px minmax(0,1fr) 44px;column-gap:13px;align-items:start;font-size:13px;line-height:18px; }.dca-annotation+.dca-annotation { margin-top:16px;padding-top:14px;border-top:1px solid var(--dsw-alias-border-l3,#e8e8e8); }\n.dca-item-number { color:var(--dsw-alias-label-tertiary,#929292);font-size:14px;line-height:20px;position:relative;cursor:pointer; }.dca-item-number input { position:absolute;width:1px;height:1px;opacity:0; }.dca-item-number:focus-within { outline:2px solid var(--dsw-alias-state-business-primary,#3a83f7);border-radius:3px; }\n.dca-item-body { min-width:0; }.dca-item-label { display:block;color:var(--dsw-alias-label-tertiary,#929292);font-size:12px;line-height:16.5px;margin-bottom:1px; }\n.dca-quote { display:block;width:100%;padding:0;border:0;background:transparent;text-align:left;color:inherit;font-family:inherit;font-size:13px;line-height:18px;font-weight:500;white-space:pre-wrap;overflow-wrap:anywhere;cursor:pointer; }\n.dca-comment-label { margin-top:8px; }.dca-comment { margin:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:18px;font-weight:500; }\n.dca-item-actions { display:flex;gap:4px;padding-top:2px; }.dca-item-actions .dca-icon { width:20px;height:20px;color:var(--dsw-alias-label-tertiary,#929292); }.dca-item-actions svg { width:14px;height:14px; }\n.dca-muted { opacity:.5; }\n[data-composer-chip="dsh-codex-annotations"] { display:none; }\n.dca-notice { border:1px solid #df8166;border-radius:12px;padding:8px 12px;color:var(--dsw-alias-label-primary,#333);display:flex;align-items:center;gap:8px;font-size:13px; }.dca-notice span { flex:1; }.dca-notice button { border:0;background:transparent;cursor:pointer;color:inherit; }\n.dca-user-message-annotations-only { padding-top:16px; }\n.dca-sent-pills { display:flex;justify-content:flex-end;margin-bottom:8px; }\n.dca-sent-pills .dca-batch-chip { border-radius:999px; }\n@media (prefers-reduced-motion:no-preference) { .dca-source.dca-flash .dca-highlight { animation:dca-flash 1s ease; } @keyframes dca-flash { 0%,100%{fill:rgba(57,160,255,.48)}50%{fill:rgba(57,160,255,.7)} } }\n';

// src/annotations/slot-decoration.js
var LAYER = Symbol.for("@deepseekharness-plugin/component-layer");
function decorateSlot(ctx, name, entry, render) {
  const layer = { inner: entry.component, active: true };
  function Decorated(props) {
    return render(layer.inner, props, layer.active);
  }
  Object.defineProperty(Decorated, LAYER, { value: layer });
  entry.component = Decorated;
  const { children: _children, ...options } = entry.options;
  const notify = ctx.slots.register({
    name,
    ...options,
    priority: Math.max(...ctx.slots.entries(name).map((item) => item.options.priority ?? 0)) + 1
  }, () => null);
  return ctx.effect(() => () => {
    if (!layer.active) return;
    layer.active = false;
    if (entry.component === Decorated) entry.component = layer.inner;
    else {
      let parent = entry.component[LAYER];
      while (parent && parent.inner !== Decorated) parent = parent.inner[LAYER];
      if (parent) parent.inner = layer.inner;
    }
    notify();
  });
}

// src/annotations/sidechat-bridge.js
function createSidechatBridge(ctx, decorateAssistant) {
  ctx.inject?.(["betterSidebar"], (scope) => {
    const sidebar = scope.get("betterSidebar");
    if (typeof sidebar?.registerSidechatAssistantDecorator !== "function") return;
    scope.effect(() => sidebar.registerSidechatAssistantDecorator("lhg-annotations", decorateAssistant));
  });
}

// src/annotations/client.jsx
var import_jsx_runtime = require("react/jsx-runtime");
var inject = ["slots", "sessions", "conversation", "uiConversation", "inputTriggers"];
var snapshot = (store) => (0, import_react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
var icon = (type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: type === "check" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m5 12 4 4L19 6" }) : type === "edit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m15 4 5 5M4 20l5-1L20 8a3.5 3.5 0 0 0-5-5L4 14l-1 7Z" }) : type === "delete" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" }) }) : type === "comment" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20 15a3 3 0 0 1-3 3H9l-4 3v-3a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3Z" }),
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 8h8M7 12h5" })
] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m6 6 12 12M18 6 6 18" }) });
function Float({ anchor, gap = 6, inset = 0, side = "top", children, className = "", onDismiss, viewport, reveal, avoid, hover }) {
  const root = (0, import_react.useRef)(null);
  const [position, setPosition] = (0, import_react.useState)({ left: 12, top: 12 });
  (0, import_react.useLayoutEffect)(() => {
    const update = () => {
      const rect = anchor(), el = root.current;
      if (!rect || !el) {
        onDismiss?.();
        return;
      }
      const area = viewport?.() ?? { left: 12, right: window.innerWidth - 12, top: 12, bottom: window.innerHeight - 12 };
      const left = Math.max(area.left, Math.min(rect.left + inset, area.right - el.offsetWidth));
      let top = side === "bottom" ? rect.bottom + gap : rect.top - el.offsetHeight - gap;
      if (side === "bottom" && top + el.offsetHeight > area.bottom) top = rect.top - el.offsetHeight - gap;
      const excluded = avoid?.();
      if (excluded && excluded.right > left && excluded.left < left + el.offsetWidth && excluded.bottom > top && excluded.top < top + el.offsetHeight) top = excluded.top - el.offsetHeight - gap;
      if (top < area.top) top = rect.bottom + gap;
      setPosition({ left, top: Math.max(area.top, Math.min(top, area.bottom - el.offsetHeight)) });
    };
    const resized = () => {
      reveal?.(root.current.offsetHeight + gap + (avoid?.()?.height ?? 0) + 2);
      update();
    };
    resized();
    const observer = new ResizeObserver(resized);
    observer.observe(root.current);
    window.addEventListener("resize", update);
    document.addEventListener("scroll", update, true);
    const outside = (e) => {
      if (!root.current?.contains(e.target) && !e.target.closest("[data-dca-marker],[data-dca-anchor]")) onDismiss?.();
    };
    const escape = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onDismiss?.();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      document.removeEventListener("scroll", update, true);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [anchor, gap, inset, side, onDismiss, viewport, reveal, avoid]);
  return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: root, "data-dca-ui": "", className: `dca-float ${className}`, style: position, ...hover, children }), document.body);
}
function useHoverCard() {
  const [expanded, setExpanded] = (0, import_react.useState)(false), timer = (0, import_react.useRef)(null);
  const close = () => {
    clearTimeout(timer.current);
    setExpanded(false);
  };
  const hover = {
    onPointerEnter: () => {
      clearTimeout(timer.current);
      setExpanded(true);
    },
    // Allow crossing the small gap between the chip and its portal card.
    onPointerLeave: () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(close, 140);
    }
  };
  (0, import_react.useEffect)(() => () => clearTimeout(timer.current), []);
  return { expanded, open: hover.onPointerEnter, close, hover };
}
function Editor({ note, face, anchor, close, initiallyExpanded = true, viewport, reveal, avoid }) {
  const input = (0, import_react.useRef)(null);
  const [expanded, setExpanded] = (0, import_react.useState)(initiallyExpanded), [draft, setDraft] = (0, import_react.useState)(note.comment);
  (0, import_react.useEffect)(() => {
    input.current?.focus({ preventScroll: true });
  }, []);
  (0, import_react.useLayoutEffect)(() => {
    if (input.current) {
      input.current.style.height = "auto";
      input.current.style.height = `${Math.max(22, input.current.scrollHeight)}px`;
    }
  }, [draft, expanded]);
  const save = () => {
    if (draft !== note.comment && face.edit(note.id, { comment: draft }) === false) return;
    close();
    face.input.focus();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Float, { anchor, gap: 7, inset: 90, className: `dca-editor ${expanded ? "dca-editor-expanded" : "dca-editor-compact"}`, onDismiss: close, viewport, reveal, avoid, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "textarea",
      {
        ref: input,
        "aria-label": `\u6279\u6CE8 ${note.number} \u7684\u53EF\u9009\u8BC4\u8BBA`,
        placeholder: "\u6DFB\u52A0\u53EF\u9009\u8BC4\u8BBA\u2026",
        rows: 1,
        value: draft,
        onPointerDown: () => setExpanded(true),
        onChange: (e) => {
          setExpanded(true);
          setDraft(e.target.value);
        },
        onKeyDown: (e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
            e.preventDefault();
            e.stopPropagation();
            save();
          }
        }
      }
    ),
    expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dca-editor-actions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dca-icon dca-delete", "aria-label": `\u5220\u9664\u6279\u6CE8 ${note.number}`, onClick: () => {
        if (face.remove(note.id) !== false) close();
      }, children: icon("delete") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dca-editor-spacer" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dca-cancel", onClick: close, children: "\u53D6\u6D88" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dca-save", onClick: save, children: "\u4FDD\u5B58" })
    ] })
  ] });
}
function AnnotationList({ notes, face, anchor, close, edit, editable = true, hover }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Float, { anchor, gap: 4, className: "dca-annotations", onDismiss: close, hover, children: notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `dca-annotation ${note.selected === false && note.status !== "sent" ? "dca-muted" : ""}`, children: [
    editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dca-item-number", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", "aria-label": `\u53D1\u9001\u6279\u6CE8 ${note.number}`, checked: note.selected, onChange: (e) => face.edit(note.id, { selected: e.target.checked }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
        note.number,
        "."
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dca-item-number", children: [
      note.number,
      "."
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dca-item-body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dca-item-label", children: "\u6240\u9009\u6587\u672C\uFF1A" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dca-quote", onClick: () => {
        close();
        face.locate(note);
      }, children: note.quote }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dca-item-label dca-comment-label", children: "\u7528\u6237\u8BC4\u8BBA\uFF1A" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dca-comment", children: note.comment || "\u672A\u6DFB\u52A0\u8BC4\u8BBA" })
    ] }),
    editable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dca-item-actions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dca-icon", "aria-label": `\u7F16\u8F91\u6279\u6CE8 ${note.number}`, onClick: (e) => edit(note, e), children: icon("edit") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dca-icon", "aria-label": `\u5220\u9664\u6279\u6CE8 ${note.number}`, onClick: () => face.remove(note.id), children: icon("delete") })
    ] })
  ] }, note.id)) });
}
var assistants = /* @__PURE__ */ new WeakMap();
function selectedAssistant(sessionId) {
  const current = window.getSelection();
  if (current?.rangeCount !== 1 || current.isCollapsed) return null;
  const range = current.getRangeAt(0);
  const start = range.startContainer;
  const source = (start.nodeType === Node.ELEMENT_NODE ? start : start.parentElement)?.closest("[data-dca-content]");
  const owner = assistants.get(source);
  if (!owner || owner.face.sessionId !== String(sessionId)) return null;
  const selector = capture(source, range, owner.nodeKey);
  return selector && { owner, selector, range };
}
function AnnotationSelectionAction({ sessionId, readText, clearSelection, dismiss, t }) {
  const selected = selectedAssistant(sessionId);
  if (!selected) return null;
  const annotate = () => {
    const current = selectedAssistant(sessionId);
    if (current?.owner !== selected.owner || readText() === null) {
      dismiss();
      return;
    }
    const range = current.range.cloneRange();
    const note = current.owner.face.add(current.selector);
    if (!note) return;
    current.owner.setOpen({ note, range, compact: true });
    clearSelection();
    dismiss();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "button",
    {
      type: "button",
      className: "dca-selection-action",
      onPointerDown: (event) => event.preventDefault(),
      onMouseDown: (event) => event.preventDefault(),
      onClick: annotate,
      children: t("annotations.annotate")
    }
  );
}
function Assistant({ inner: Inner, dca: face, citations = true, ...props }) {
  const root = (0, import_react.useRef)(null), source = (0, import_react.useRef)(null);
  const view = snapshot(face.store);
  const [open, setOpen] = (0, import_react.useState)(null), [layout, setLayout] = (0, import_react.useState)([]);
  const citationPopup = useHoverCard(), citationTimer = (0, import_react.useRef)(null);
  const [citationTarget, setCitationTarget] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => () => clearTimeout(citationTimer.current), []);
  const nodeKey = String(props.node.key);
  const previewCitation = (event) => {
    if (!citations) return;
    const link = event.target.closest(CITATION_SELECTOR);
    if (!link || link.contains(event.relatedTarget)) return;
    clearTimeout(citationTimer.current);
    const show = () => {
      const number = citationNumber(link.getAttribute("href"));
      const note = number === null ? null : face.reference(number, nodeKey);
      if (!note) return;
      setCitationTarget({ note, element: link });
      citationPopup.open();
    };
    if (event.type === "focus") show();
    else citationTimer.current = setTimeout(show, 500);
  };
  const leaveCitation = (event) => {
    if (!citations) return;
    const link = event.target.closest(CITATION_SELECTOR);
    if (!link || link.contains(event.relatedTarget)) return;
    clearTimeout(citationTimer.current);
    citationPopup.hover.onPointerLeave();
  };
  const activateCitation = (event) => {
    if (!citations) return;
    const link = event.target.closest(CITATION_SELECTOR);
    if (!link || !source.current?.contains(link)) return;
    event.preventDefault();
    event.stopPropagation();
    clearTimeout(citationTimer.current);
    citationPopup.close();
    if (event.type === "auxclick") return;
    const number = citationNumber(link.getAttribute("href"));
    if (number === null) {
      face.report("\u6279\u6CE8\u5F15\u7528\u7684\u7F16\u53F7\u65E0\u6548\u3002");
      return;
    }
    face.cite(number, nodeKey);
  };
  (0, import_react.useLayoutEffect)(() => {
    if (!citations) return;
    const label = () => {
      for (const link of source.current.querySelectorAll(CITATION_SELECTOR)) {
        const number = citationNumber(link.getAttribute("href"));
        link.dataset.dcaUi = "";
        link.removeAttribute("title");
        const note = number === null ? null : face.reference(number, nodeKey);
        const lines = note?.quote.split("\n").length;
        link.setAttribute("aria-label", number === null ? "\u65E0\u6548\u7684\u6279\u6CE8\u5F15\u7528" : !note ? `\u6CE8\u91CA ${number}` : lines > 1 ? `\u6CE8\u91CA ${number}\uFF1A\u6240\u9009\u6587\u672C\uFF0C${lines} \u884C` : `\u6CE8\u91CA ${number}\uFF1A${note.quote}`);
        link.removeAttribute("target");
      }
    };
    label();
    const observer = new MutationObserver(label);
    observer.observe(source.current, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [props.node, citations]);
  const notes = view.annotations.filter((a) => a.nodeKey === nodeKey && a.status === "pending");
  (0, import_react.useLayoutEffect)(() => {
    const element = source.current;
    assistants.set(element, { face, nodeKey, setOpen });
    return () => {
      assistants.delete(element);
    };
  }, [face, nodeKey]);
  (0, import_react.useLayoutEffect)(() => {
    let frame;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!root.current || !source.current) return;
        const bounds = root.current.getBoundingClientRect();
        const used = [];
        setLayout(notes.flatMap((note) => {
          const range = restoreRange(source.current, note);
          if (!range) return [];
          const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0).map((r) => ({ left: r.left - bounds.left, top: r.top - bounds.top, width: r.width, height: r.height }));
          if (!rects.length) return [];
          const paint = { left: Math.min(...rects.map((r) => r.left)), top: Math.min(...rects.map((r) => r.top)) };
          paint.width = Math.max(...rects.map((r) => r.left + r.width)) - paint.left;
          paint.height = Math.max(...rects.map((r) => r.top + r.height)) - paint.top;
          const path = rects.map((r) => `M${r.left - paint.left},${r.top - paint.top}h${r.width}v${r.height}h${-r.width}Z`).join("");
          const firstTop = Math.min(...rects.map((r) => r.top));
          const firstRight = Math.max(...rects.filter((r) => Math.abs(r.top - firstTop) < 2).map((r) => r.left + r.width));
          let left = Math.max(0, Math.min(firstRight - 27, bounds.width - 27)), top = firstTop - 29;
          const initialLeft = left;
          while (used.some((p) => Math.abs(p.top - top) < 27 && Math.abs(p.left - left) < 29)) {
            left -= 31;
            if (left < 0) {
              left = initialLeft;
              top -= 31;
            }
          }
          used.push({ left, top });
          return [{ note, paint, path, left, top }];
        }));
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root.current);
    const mo = new MutationObserver(measure);
    mo.observe(source.current, { childList: true, subtree: true, characterData: true });
    window.addEventListener("resize", measure);
    document.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("scroll", measure, true);
    };
  }, [view, props.node]);
  (0, import_react.useEffect)(() => {
    let timer;
    const locate = (event) => {
      if (event.detail.sessionId !== face.sessionId || event.detail.note.nodeKey !== nodeKey) return;
      const note = event.detail.note, range = restoreRange(source.current, note);
      if (!range) {
        face.report("\u539F\u6587\u5DF2\u53D8\u5316\uFF0C\u65E0\u6CD5\u51C6\u786E\u5B9A\u4F4D\uFF1B\u6279\u6CE8\u539F\u6587\u4ECD\u4FDD\u7559\u3002");
        return;
      }
      const editing = event.type === "dca:edit" && note.status !== "sent";
      setOpen(editing ? { note, reveal: true } : null);
      const current = window.getSelection();
      current?.removeAllRanges();
      revealQuote(root.current, range, {
        spaceAbove: editing ? 100 : 36,
        behavior: editing || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
      });
      if (note.status === "sent") {
        current?.addRange(range);
        return;
      }
      root.current.classList.add("dca-flash");
      clearTimeout(timer);
      timer = setTimeout(() => root.current?.classList.remove("dca-flash"), 1200);
    };
    window.addEventListener("dca:locate", locate);
    window.addEventListener("dca:edit", locate);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("dca:locate", locate);
      window.removeEventListener("dca:edit", locate);
    };
  }, [face, nodeKey]);
  const active = open && view.annotations.find((a) => a.id === open.note.id);
  const anchor = () => (restoreRange(source.current, active) ?? open.range ?? root.current).getBoundingClientRect();
  const close = () => setOpen(null);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { ref: root, className: "dca-source", "data-dca-node-key": nodeKey, "data-dca-session": face.sessionId, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "div",
      {
        ref: source,
        "data-dca-content": "",
        onClickCapture: activateCitation,
        onAuxClickCapture: activateCitation,
        onPointerOverCapture: previewCitation,
        onPointerOutCapture: leaveCitation,
        onFocusCapture: previewCitation,
        onBlurCapture: leaveCitation,
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inner, { ...props })
      }
    ),
    citationPopup.expanded && citationTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      Float,
      {
        side: "bottom",
        gap: 4,
        className: "dca-citation-preview",
        anchor: () => citationTarget.element.isConnected ? citationTarget.element.getBoundingClientRect() : null,
        onDismiss: citationPopup.close,
        hover: citationPopup.hover,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dca-citation-label", children: "\u6240\u9009\u6587\u672C\uFF1A" }),
            citationTarget.note.quote.includes("\n") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { className: "dca-citation-code", tabIndex: 0, role: "region", "aria-label": "\u6240\u9009\u6CE8\u91CA\u6587\u672C", children: citationTarget.note.quote }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dca-citation-text", children: citationTarget.note.quote })
          ] }),
          citationTarget.note.comment.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dca-citation-label", children: "\u7528\u6237\u8BC4\u8BBA\uFF1A" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dca-citation-text", children: citationTarget.note.comment })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dca-layer", "data-dca-ui": "", children: layout.map(({ note, paint, path, left, top }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.default.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { "data-dca-highlight": note.id, className: "dca-highlight", style: paint, viewBox: `0 0 ${paint.width} ${paint.height}`, "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: path, fillRule: "nonzero" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          className: "dca-marker",
          "data-dca-marker": note.id,
          style: { left, top },
          "aria-label": `\u6279\u6CE8 ${note.number}\uFF0C\u5F85\u53D1\u9001`,
          onClick: () => setOpen({ note }),
          children: note.number
        }
      )
    ] }, note.id)) }),
    open && active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      Editor,
      {
        note: active,
        face,
        anchor,
        close,
        initiallyExpanded: !open.compact,
        avoid: () => root.current.querySelector(`[data-dca-marker="${CSS.escape(active.id)}"]`)?.getBoundingClientRect(),
        viewport: () => readingViewport(root.current),
        reveal: open.reveal ? (height) => revealQuote(root.current, restoreRange(source.current, active), { spaceAbove: height, center: false }) : void 0
      },
      active.id
    )
  ] });
}
function Dock({ dca: face }) {
  const view = snapshot(face.store), notice = snapshot(face.notice);
  const popup = useHoverCard(), [editing, setEditing] = (0, import_react.useState)(null);
  const trigger = (0, import_react.useRef)(null);
  const pending = view.annotations.filter((a) => a.status === "pending");
  (0, import_react.useEffect)(() => {
    const open = (e) => {
      if (e.detail === face.sessionId) popup.open();
    };
    window.addEventListener("dca:open-list", open);
    return () => window.removeEventListener("dca:open-list", open);
  }, [face]);
  if (!pending.length && !notice) return null;
  const edit = (note, event) => {
    popup.close();
    const mounted = [...document.querySelectorAll("[data-dca-node-key]")].some((el) => el.dataset.dcaSession === face.sessionId && el.dataset.dcaNodeKey === note.nodeKey);
    if (mounted) window.dispatchEvent(new CustomEvent("dca:edit", { detail: { sessionId: face.sessionId, note } }));
    else setEditing({ id: note.id, element: trigger.current });
  };
  const edited = view.annotations.find((a) => a.id === editing?.id);
  const count = pending.filter((a) => a.selected).length;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dca-dock", "data-dca-ui": "", "data-dca-dock": "", children: [
    notice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { role: "alert", className: "dca-notice", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: notice }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { "aria-label": "\u5173\u95ED\u63D0\u793A", onClick: face.dismiss, children: "\xD7" })
    ] }),
    !!pending.length && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dca-batch-chip", "data-dca-anchor": "", ...popup.hover, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          ref: trigger,
          className: "dca-batch-open",
          "aria-label": count + " \u6761\u6CE8\u91CA",
          "aria-expanded": popup.expanded,
          onFocus: popup.open,
          onClick: () => {
            popup.close();
            face.locate(pending.find((a) => a.selected) ?? pending[0]);
          },
          children: [
            icon("comment"),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
              count,
              " \u6761\u6CE8\u91CA"
            ] })
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dca-chip-remove", "aria-label": "\u5220\u9664\u5168\u90E8\u5F85\u53D1\u9001\u6279\u6CE8", onClick: () => {
        if (face.clear() !== false) popup.close();
      }, children: icon("close") })
    ] }),
    popup.expanded && !!pending.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnnotationList, { notes: pending, face, anchor: () => trigger.current?.closest(".dca-batch-chip").getBoundingClientRect(), close: popup.close, hover: popup.hover, edit }),
    edited && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Editor, { note: edited, face, anchor: () => editing.element.getBoundingClientRect(), close: () => setEditing(null) }, edited.id)
  ] });
}
function Attachments({ inner: Inner, dca: face, ...props }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inner, { ...props }),
    face && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dock, { dca: face })
  ] });
}
function User({ inner: Inner, dca: face, ...props }) {
  const popup = useHoverCard(), trigger = (0, import_react.useRef)(null);
  const payloads = [];
  const content = (props.node.data.content ?? []).map((block) => {
    if (block.type !== "text") return block;
    const decoded = decodeText(block.text);
    payloads.push(...decoded.payloads);
    return decoded.payloads.length ? { ...block, text: decoded.text } : block;
  });
  if (!payloads.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inner, { ...props });
  const notes = payloads.flatMap((p) => p.annotations).map((note) => ({ ...note, status: "sent" }));
  const annotationOnly = !content.some((block) => block.type !== "text" || block.text.trim()) && !props.node.data.referenceLabels?.length;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `dca-user-message${annotationOnly ? " dca-user-message-annotations-only" : ""}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dca-sent-pills", "data-dca-ui": "", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dca-batch-chip", "data-dca-anchor": "", ...popup.hover, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "button",
      {
        ref: trigger,
        className: "dca-batch-open",
        "aria-label": `${notes.length} \u6761\u5DF2\u53D1\u9001\u6CE8\u91CA`,
        "aria-expanded": popup.expanded,
        onFocus: popup.open,
        onClick: () => {
          popup.close();
          face.locate(notes[0]);
        },
        children: [
          icon("comment"),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
            notes.length,
            " \u6761\u6CE8\u91CA"
          ] })
        ]
      }
    ) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inner, { ...props, node: { ...props.node, data: { ...props.node.data, content } } }),
    popup.expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnnotationList, { notes, face, editable: false, anchor: () => trigger.current.closest(".dca-batch-chip").getBoundingClientRect(), close: popup.close, hover: popup.hover })
  ] });
}
function apply(ctx) {
  const runtime = createRuntime(ctx);
  const Content = ({ children }) => children;
  const Decorator = ({ parentSessionId, threadId, seq, children }) => {
    const node = (0, import_react.useMemo)(() => ({ key: JSON.stringify(["sidechat", threadId, seq]) }), [threadId, seq]);
    const face = runtime.faceFor(parentSessionId);
    if (!face) return children;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assistant, { inner: Content, dca: face, node, citations: false, children });
  };
  createSidechatBridge(ctx, Decorator);
  const style = document.createElement("style");
  style.dataset.plugin = "@davidli/dsh-lhg-btw";
  style.dataset.pluginCss = "@davidli/dsh-lhg-btw/annotations.css";
  style.textContent = styles_default;
  document.head.append(style);
  ctx.effect(() => () => {
    runtime.dispose();
    style.remove();
  });
  ctx.effect(() => ctx.inputTriggers.registerSource(runtime.source));
  const actions = "conversation.chat.selection-actions";
  ctx.effect(() => ctx.slots.inject(actions, () => ctx.slots.register({
    name: actions,
    id: "annotations.selection",
    order: 50,
    locale: NS
  }, AnnotationSelectionAction)));
  const registrations = /* @__PURE__ */ new Map();
  const names = ["conversation.chat.node", "conversation.input.attachments"];
  const decorate = () => {
    const entries = names.flatMap((name) => ctx.slots.entries(name));
    for (const [entry, release] of registrations) if (!entries.includes(entry)) {
      registrations.delete(entry);
      release();
    }
    for (const name of names) for (const entry of ctx.slots.entries(name)) {
      const Wrapper = name === "conversation.input.attachments" ? Attachments : entry.options.key === "assistant-step" ? Assistant : ["user", "steering"].includes(entry.options.key) ? User : null;
      if (!Wrapper || (entry.options.priority ?? 0) !== 0 || registrations.has(entry)) continue;
      registrations.set(entry, () => {
      });
      const release = decorateSlot(ctx, name, entry, (original, props, active) => {
        if (!active || Wrapper === Assistant && props.groupPart === "reasoning") return import_react.default.createElement(original, props);
        const face = props.sessionId == null ? null : runtime.faceFor(props.sessionId);
        if (!face) return import_react.default.createElement(original, props);
        return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrapper, { ...props, dca: face, inner: original });
      });
      registrations.set(entry, release);
    }
  };
  for (const name of names) ctx.slots.inject(name, decorate);
  const off = ctx.on("slots/changed", (name) => {
    if (names.includes(name)) decorate();
  });
  ctx.effect(() => () => {
    off();
    for (const release of [...registrations.values()].reverse()) release();
    registrations.clear();
  });
}

// src/module-settings.ts
var SETTINGS_NAMESPACE = "michengai-btw";
var MODULE_KEYS = ["btw", "annotations", "reasoningShortcuts"];
var DEFAULT_MODULE_SETTINGS = { btw: true, annotations: true, reasoningShortcuts: true };
function moduleSettings(value) {
  const source = value && typeof value === "object" ? value : {};
  return Object.fromEntries(MODULE_KEYS.map((key) => {
    const field = source[key];
    const current = field && typeof field === "object" && "get" in field && typeof field.get === "function" ? field.get() : field;
    return [key, typeof current === "boolean" ? current : true];
  }));
}
function moduleLifecycle(ctx, mounts) {
  const active = /* @__PURE__ */ new Map();
  let desired = { ...DEFAULT_MODULE_SETTINGS };
  let closed = false;
  let tail = Promise.resolve();
  const reconcile = async () => {
    for (const key of MODULE_KEYS) {
      const fiber = active.get(key);
      if (fiber && (!desired[key] || closed)) {
        active.delete(key);
        try {
          await fiber.dispose();
        } catch (error) {
          ctx.logger.warn(error);
        }
      }
    }
    if (closed) return;
    for (const key of MODULE_KEYS) {
      const mount = mounts[key];
      if (desired[key] && mount && !active.has(key)) {
        const fiber = ctx.plugin(mount);
        active.set(key, fiber);
        try {
          await fiber.await();
        } catch (error) {
          active.delete(key);
          ctx.logger.warn(error);
          try {
            await fiber.dispose();
          } catch (cleanupError) {
            ctx.logger.warn(cleanupError);
          }
        }
      }
    }
  };
  const update = (settings) => {
    desired = settings;
    tail = tail.then(reconcile).catch((error) => {
      ctx.logger.warn(error);
    });
    return tail;
  };
  ctx.effect(() => async () => {
    closed = true;
    await tail;
    await reconcile();
  });
  return { update };
}

// src/client/effort-controller.ts
function same(a, b) {
  return a?.provider === b?.provider && a?.model === b?.model && a?.reasoningEffort === b?.reasoningEffort;
}
function effortPosition(state) {
  const current = state.current;
  if (!current || state.routable !== true) return void 0;
  const reasoning = state.groups.find((group) => group.id === current.provider)?.models.find((model) => model.id === current.model)?.reasoning;
  if (!reasoning || reasoning.efforts.length < 2) return void 0;
  const index = reasoning.efforts.findIndex((level) => level.id === (current.reasoningEffort ?? reasoning.defaultEffort));
  if (index < 0) return void 0;
  return { current, efforts: reasoning.efforts, index };
}
var EffortController = class {
  constructor(directoryFor, timeoutMs = 5e3) {
    this.directoryFor = directoryFor;
    this.timeoutMs = timeoutMs;
  }
  queues = /* @__PURE__ */ new Map();
  disposed = false;
  /** Returns whether the gesture belongs to this feature (including clamped boundaries). */
  move(sessionId, direction) {
    if (this.disposed) return false;
    let directory;
    try {
      directory = this.directoryFor(sessionId);
    } catch {
      return false;
    }
    const existing = this.queues.get(sessionId);
    if (existing && existing.directory !== directory) this.cancel(sessionId);
    const queue = this.queues.get(sessionId);
    const state = directory.store.getSnapshot();
    if (!effortPosition(state)) return false;
    if (queue && !queue.stop.signal.aborted) {
      queue.moves.push(direction);
      return true;
    }
    if (state.status !== "ready" || state.pending !== null) return false;
    const created = { directory, moves: [direction], stop: new AbortController() };
    this.queues.set(sessionId, created);
    void this.drain(sessionId, created);
    return true;
  }
  cancel(sessionId) {
    const queue = this.queues.get(sessionId);
    queue?.stop.abort();
    this.queues.delete(sessionId);
  }
  reset() {
    for (const id of this.queues.keys()) this.cancel(id);
  }
  dispose() {
    this.disposed = true;
    this.reset();
  }
  async drain(id, queue) {
    let expected = queue.directory.store.getSnapshot().current;
    try {
      while (queue.moves.length && !queue.stop.signal.aborted) {
        if (this.directoryFor(id) !== queue.directory) return;
        const state = queue.directory.store.getSnapshot();
        const position = effortPosition(state);
        if (!position || !same(state.current, expected) || state.status !== "ready" || state.pending !== null) return;
        const direction = queue.moves.shift();
        const next = position.efforts[position.index + direction];
        if (!next) continue;
        const target = { provider: position.current.provider, model: position.current.model, reasoningEffort: next.id };
        if (!await this.selectConfirmed(queue, position.current, target)) return;
        expected = target;
      }
    } catch {
    } finally {
      if (this.queues.get(id) === queue) this.queues.delete(id);
    }
  }
  selectConfirmed(queue, before, target) {
    return new Promise((resolve) => {
      const { directory, stop } = queue;
      let settled = false;
      let acknowledged = false;
      let off = () => {
      };
      let timer;
      const finish = (accepted) => {
        if (settled) return;
        settled = true;
        off();
        clearTimeout(timer);
        stop.signal.removeEventListener("abort", abort);
        if (!accepted) stop.abort();
        resolve(accepted);
      };
      const abort = () => finish(false);
      const check = () => {
        const state = directory.store.getSnapshot();
        if (stop.signal.aborted || state.status === "error" || state.status === "loading" || state.status === "idle" || !effortPosition(state)?.efforts.some((level) => level.id === target.reasoningEffort) || !same(state.current, before) && !same(state.current, target) || state.pending !== null && !same(state.pending, target)) return finish(false);
        if (acknowledged && state.status === "ready" && state.pending === null && same(state.current, target)) finish(true);
      };
      off = directory.store.subscribe(check);
      stop.signal.addEventListener("abort", abort, { once: true });
      timer = setTimeout(() => finish(false), this.timeoutMs);
      if (stop.signal.aborted) return finish(false);
      try {
        directory.select(target).then((result) => {
          if (!result.ok) return finish(false);
          acknowledged = true;
          check();
        }, () => finish(false));
      } catch {
        finish(false);
      }
    });
  }
};

// src/client/effort-shortcuts.ts
function installEffortShortcuts(shortcuts, controller, label) {
  const disposers = [];
  try {
    for (const direction of ["up", "down"]) {
      disposers.push(shortcuts.registerFixed({
        id: `btw.effort.${direction}`,
        label: () => label(direction),
        keys: ["Shift", direction === "up" ? "\u2191" : "\u2193"],
        bindings: [{ code: direction === "up" ? "ArrowUp" : "ArrowDown", modifiers: ["shift"] }],
        group: "input"
      }));
    }
    disposers.push(shortcuts.observeFixedInput((input) => {
      if (input.type === "reset") {
        controller.reset();
        return;
      }
      const { gesture: g, context } = input;
      if (!g.shift || g.alt || g.control || g.meta || g.secondCode || g.composing || g.defaultPrevented || g.code !== "ArrowUp" && g.code !== "ArrowDown" || context.region !== "editable" || context.modal !== null) return;
      const composer = context.target?.closest("[data-composer-input]");
      if (!composer || composer.getAttribute("contenteditable") === "false" || composer.hasAttribute("data-composer-composing")) return;
      const document2 = composer.ownerDocument;
      if (!composer.contains(document2.activeElement)) return;
      if (document2.querySelector('[role="menu"], [role="listbox"], [aria-haspopup="menu"][aria-expanded="true"], [aria-haspopup="listbox"][aria-expanded="true"]')) return;
      const sessionId = composer.closest("[data-conversation-session]")?.dataset.conversationSession;
      if (sessionId && controller.move(sessionId, g.code === "ArrowUp" ? 1 : -1)) input.consume();
    }));
  } catch (error) {
    disposers.reverse().forEach((dispose) => dispose());
    controller.dispose();
    throw error;
  }
  return () => {
    disposers.reverse().forEach((dispose) => dispose());
    controller.dispose();
  };
}
function apply2(ctx) {
  ctx.inject(["shortcuts", "modelDirectories"], (scope) => {
    if (typeof scope.shortcuts.registerFixed !== "function" || typeof scope.shortcuts.observeFixedInput !== "function" || typeof scope.modelDirectories.directoryFor !== "function") return;
    const t = scope.locale.bind(NS);
    scope.effect(() => installEffortShortcuts(
      scope.shortcuts,
      new EffortController((id) => scope.modelDirectories.directoryFor(id)),
      (direction) => t(direction === "up" ? "effort.up" : "effort.down")
    ));
  });
}

// src/client/quote-label.ts
var import_react2 = __toESM(require("react"), 1);
var TEXT_INTERACTION_SLOT = "conversation.chat.text-interaction";
function shortenQuoteTranslate(t) {
  if (typeof t !== "function") return t;
  return (key, ...args) => {
    const value = t(key, ...args);
    return key === "quote.add" && value === "\u5F15\u7528\u6587\u672C" ? "\u5F15\u7528" : value;
  };
}
function applyQuoteLabel(ctx) {
  const slots = ctx.get("slots");
  if (!slots) return;
  const registrations = /* @__PURE__ */ new Map();
  const decorate = () => {
    const entries = slots.entries(TEXT_INTERACTION_SLOT);
    for (const [entry, release] of registrations) {
      if (!entries.includes(entry)) {
        registrations.delete(entry);
        release();
      }
    }
    for (const entry of entries) {
      if (entry.options.key !== "quote" || (entry.options.priority ?? 0) !== 0 || registrations.has(entry)) continue;
      registrations.set(entry, () => {
      });
      const release = decorateSlot(ctx, TEXT_INTERACTION_SLOT, entry, (original, props, active) => {
        if (!active) return import_react2.default.createElement(original, props);
        return import_react2.default.createElement(original, { ...props, t: shortenQuoteTranslate(props.t) });
      });
      registrations.set(entry, release);
    }
  };
  ctx.effect(() => slots.inject(TEXT_INTERACTION_SLOT, decorate));
  const off = ctx.on("slots/changed", (name) => {
    if (name === TEXT_INTERACTION_SLOT) decorate();
  });
  ctx.effect(() => () => {
    off();
    for (const release of [...registrations.values()].reverse()) release();
    registrations.clear();
  });
}

// src/client/recap.ts
var RECAP_PROMPT = "1. \u5BF9\u8BDD\u4E3B\u7EBF recap\uFF0C\u6574\u7406\u5176\u4E2D\u4FE1\u606F\u3002\n2. \u7ED9\u6211\u5BF9\u6211\u6700\u91CD\u8981\u7684\u4FE1\u606F\u3002";
function applyRecap(ctx) {
  ctx.inject(["commandUi", "sessions", "conversation"], (scope) => {
    const commands = scope.get("commandUi");
    if (!commands?.register) return;
    const sessions = scope.get("sessions");
    const conversation = scope.get("conversation");
    let active = true;
    const pending = /* @__PURE__ */ new Set();
    scope.effect(() => () => {
      active = false;
      for (const cancel of pending) cancel();
    });
    const inputFor = ({ sessionId }) => {
      if (sessions.subagentAddress?.(sessionId)) return;
      const actx = sessions.scope(sessionId);
      if (!actx) return;
      return { actx, input: conversation.input.for(actx) };
    };
    commands.register({
      name: "recap",
      description: () => "\u56DE\u987E\u5BF9\u8BDD\u4E3B\u7EBF\uFF0C\u63D0\u70BC\u5BF9\u6211\u6700\u91CD\u8981\u7684\u4FE1\u606F\u5E76\u53D1\u9001",
      // The host evaluates all contributions in one candidates() call. Keep
      // availability read-only: resolving an input here can hide the whole source.
      available: ({ sessionId }) => !sessions.subagentAddress?.(sessionId) && !!sessions.scope(sessionId),
      ui: {
        kind: "action",
        // Menu Enter may still be inside Lexical's update; edit after that commit.
        run: (session) => queueMicrotask(() => {
          if (!active) return;
          const target = inputFor(session);
          if (!target) return;
          const { actx, input } = target;
          input.setDraft(RECAP_PROMPT);
          const revision = input.state.getSnapshot().draftRev;
          let off = () => {
          };
          let cancelled = false;
          const cancel = () => {
            cancelled = true;
            off();
            pending.delete(cancel);
          };
          const check = () => {
            const state = input.state.getSnapshot();
            if (state.draftRev !== revision || state.draft !== RECAP_PROMPT) {
              cancel();
              return;
            }
            if (state.phase !== "plain") return;
            off();
            queueMicrotask(() => {
              const current = input.state.getSnapshot();
              if (!cancelled && sessions.scope(session.sessionId) === actx && current.phase === "plain" && current.draftRev === revision && current.draft === RECAP_PROMPT) {
                cancel();
                input.submit();
              } else cancel();
            });
          };
          pending.add(cancel);
          off = input.state.subscribe(check);
          check();
        })
      }
    });
  });
}

// src/client/theme-switcher.tsx
var import_react3 = require("react");
var import_client = require("@deepseek-ai/dsh-client-ui-primitives/client");
var import_jsx_runtime2 = require("react/jsx-runtime");
var choices = [
  { id: "light", Icon: import_client.IconLightOutlineMedium },
  { id: "dark", Icon: import_client.IconDarkOutlineMedium },
  { id: "system", Icon: import_client.IconFollowsystemOutlineMedium }
];
function ThemeSwitcher({ source, t }) {
  const preference = (0, import_react3.useSyncExternalStore)(source.subscribe, source.getSnapshot, source.getSnapshot);
  const [open, setOpen] = (0, import_react3.useState)(false);
  const selected = choices.find((choice) => choice.id === preference);
  const Icon = selected?.Icon ?? import_client.IconFollowsystemOutlineMedium;
  const label = t("theme.switch", { theme: selected ? t(`theme.${selected.id}`) : preference });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    import_client.Menu,
    {
      open,
      onClose: () => setOpen(false),
      align: "end",
      portal: true,
      autoFocus: true,
      compact: true,
      selectedId: preference,
      items: choices.map(({ id, Icon: Icon2 }) => ({ id, label: t(`theme.${id}`), icon: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon2, {}) })),
      onSelect: (id) => {
        source.setTheme(id);
        setOpen(false);
      },
      anchor: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_client.Tooltip, { label, side: "bottom", align: "end", portal: true, disabled: open, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        import_client.Button,
        {
          type: "button",
          size: "sm",
          "aria-label": label,
          "aria-haspopup": "menu",
          "aria-expanded": open,
          style: { width: 28, padding: 0, flexShrink: 0 },
          onClick: () => setOpen((value) => !value),
          children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, {})
        }
      ) })
    }
  );
}
function apply3(ctx) {
  ctx.inject(["theme", "slots", "locale"], (scope) => {
    const source = {
      getSnapshot: () => scope.theme.getTheme().preference,
      subscribe: (listener) => scope.on("theme/change", listener),
      setTheme: (id) => scope.theme.setTheme(id)
    };
    scope.slots.inject("conversation.session.header.utilities", () => scope.slots.register({
      name: "conversation.session.header.utilities",
      id: "lhg-theme-switcher",
      order: 50,
      locale: NS
    }, ({ t }) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ThemeSwitcher, { source, t })));
  });
}

// src/sidechat/client/index.ts
var client_exports = {};
__export(client_exports, {
  apply: () => apply4,
  inject: () => inject2
});

// src/sidechat/typert/typert.remote-client.js
var import_zod = require("zod");

// node_modules/@deepseek-ai/dsh-typert-protocol/lib/types/remote-info.js
function createTypertRemoteInfo(spec, zod) {
  return new RemoteInfo(spec, zod);
}
var RemoteInfo = class {
  spec;
  zod;
  index;
  constructor(spec, zod) {
    this.spec = spec;
    this.zod = zod;
  }
  get package() {
    return this.spec.package;
  }
  get descriptors() {
    return this.resolve().descriptors;
  }
  get methods() {
    return this.resolve().methods;
  }
  resolve() {
    if (this.index !== void 0)
      return this.index;
    const zod = this.zod;
    const descriptors = [];
    const methods = /* @__PURE__ */ Object.create(null);
    for (const [endpoint, definition] of Object.entries(this.spec.methods)) {
      const separator = endpoint.indexOf("/");
      const namespace = endpoint.slice(0, separator);
      const method = endpoint.slice(separator + 1);
      const parameters = definition.parameters.map((parameter) => ({ ...parameter, wire: parameter.wire ?? parameter.name }));
      const descriptor = {
        ...definition,
        id: `${this.spec.package}#${endpoint}`,
        namespace,
        method,
        parameters,
        result: definition.result.description === void 0 ? definition.result : new ResultValue(definition.result)
      };
      if (definition.invocation.kind === "direct") {
        const inputs = [];
        const direct = Object.assign(descriptor, {
          input(options) {
            const strict = options?.strict === true;
            return inputs[strict ? 1 : 0] ??= new NamedInput(parameters, strict, zod);
          },
          invoke(remote, input, signal) {
            const named = input;
            const values = parameters.map((parameter) => named[parameter.wire]);
            if (definition.cancellation !== void 0)
              values.push(signal);
            const receiver = Reflect.get(remote, namespace);
            const call = Reflect.get(receiver, method);
            return call.apply(receiver, values);
          }
        });
        methods[endpoint] = direct;
      }
      descriptors.push(descriptor);
    }
    return this.index = { descriptors, methods };
  }
};
function optional(parameter) {
  return parameter.source === "json" && parameter.acceptsUndefined === true;
}
var NamedInput = class {
  parameters;
  strict;
  zod;
  schema;
  projection;
  constructor(parameters, strict, zod) {
    this.parameters = parameters;
    this.strict = strict;
    this.zod = zod;
  }
  codec(parameter) {
    return this.strict ? parameter.strictCodec : parameter.codec;
  }
  create = () => this.schema ??= this.zod.strictObject(Object.fromEntries(this.parameters.map((parameter) => {
    const value = this.codec(parameter).create();
    return [parameter.wire, optional(parameter) ? value.optional() : value.nonoptional()];
  })));
  get jsonSchema() {
    return this.project().jsonSchema;
  }
  get jsonSchemaError() {
    return this.project().jsonSchemaError;
  }
  project() {
    if (this.projection !== void 0)
      return this.projection;
    const unavailable = this.parameters.find((parameter) => this.codec(parameter).jsonSchema === void 0);
    if (unavailable !== void 0) {
      return this.projection = { jsonSchemaError: this.codec(unavailable).jsonSchemaError ?? `No JSON Schema for parameter ${unavailable.wire}` };
    }
    return this.projection = {
      jsonSchema: {
        type: "object",
        properties: Object.fromEntries(this.parameters.map((parameter) => [parameter.wire, {
          ...this.codec(parameter).jsonSchema,
          ...parameter.description === void 0 ? {} : { description: parameter.description }
        }])),
        required: this.parameters.filter((parameter) => !optional(parameter)).map((parameter) => parameter.wire),
        additionalProperties: false
      }
    };
  }
};
var ResultValue = class {
  spec;
  projection;
  constructor(spec) {
    this.spec = spec;
  }
  get mode() {
    return this.spec.mode;
  }
  get typeSymbol() {
    return this.spec.typeSymbol;
  }
  get create() {
    return this.spec.create;
  }
  get decode() {
    return this.spec.decode;
  }
  get encode() {
    return this.spec.encode;
  }
  get description() {
    return this.spec.description;
  }
  get jsonSchemaError() {
    return this.spec.jsonSchemaError;
  }
  get jsonSchema() {
    if (this.projection === void 0) {
      const schema = this.spec.jsonSchema;
      this.projection = { value: schema === void 0 ? void 0 : { ...schema, description: this.spec.description } };
    }
    return this.projection.value;
  }
};

// src/sidechat/typert/typert.remote-client.js
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_parameter_0$schema$value;
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_parameter_0$schema = () => _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_parameter_0$schema$value ??= import_zod.z.object({
  "sessionId": import_zod.z.string().readonly()
});
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_result$schema$value;
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_result$schema = () => _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_result$schema$value ??= import_zod.z.object({
  "archived": import_zod.z.boolean().readonly()
});
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_parameter_0$schema$value;
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_parameter_0$schema = () => _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_parameter_0$schema$value ??= import_zod.z.object({
  "sessionId": import_zod.z.string().readonly(),
  "titlePrefix": import_zod.z.string().readonly().optional()
});
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_result$schema$value;
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_result$schema = () => _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_result$schema$value ??= import_zod.z.object({
  "sessionId": import_zod.z.string().readonly()
});
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_parameter_0_strict$schema$value;
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_parameter_0_strict$schema = () => _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_parameter_0_strict$schema$value ??= import_zod.z.strictObject({
  "sessionId": import_zod.z.string().readonly()
});
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_parameter_0_strict$schema$value;
var _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_parameter_0_strict$schema = () => _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_parameter_0_strict$schema$value ??= import_zod.z.strictObject({
  "sessionId": import_zod.z.string().readonly(),
  "titlePrefix": import_zod.z.string().readonly().optional()
});
var TYPERT_REMOTE = createTypertRemoteInfo({
  package: "@davidli/dsh-lhg-btw",
  methods: {
    "sidechat/archiveUnused": {
      service: "sidechat",
      description: "Silently archive a side conversation when its post-fork Host log contains no usage event.",
      invocation: { kind: "direct" },
      parameters: [
        {
          name: "request",
          description: "side conversation Session identity.",
          source: "json",
          codec: {
            mode: "strict",
            typeSymbol: "@davidli/dsh-lhg-btw/types#SidechatArchiveUnusedRequest",
            create: _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_parameter_0$schema,
            jsonSchema: { "type": "object", "properties": { "sessionId": { "type": "string" } }, "required": ["sessionId"], "additionalProperties": true }
          },
          strictCodec: {
            mode: "strict",
            typeSymbol: "@davidli/dsh-lhg-btw/types#SidechatArchiveUnusedRequest",
            create: _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_parameter_0_strict$schema,
            jsonSchema: { "type": "object", "properties": { "sessionId": { "type": "string" } }, "required": ["sessionId"], "additionalProperties": false }
          }
        }
      ],
      result: {
        mode: "strict",
        typeSymbol: "@davidli/dsh-lhg-btw/types#SidechatArchiveUnusedValue",
        create: _deepseek_ai_dsh_client_ui_sidechat_sidechat_archiveUnused_result$schema,
        description: "whether the side conversation was archived.",
        jsonSchema: { "type": "object", "properties": { "archived": { "type": "boolean" } }, "required": ["archived"], "additionalProperties": true }
      },
      sourceLocation: { "file": "packages/experimental/client-ui-sidechat/src/index.ts", "line": 100, "column": 3 }
    },
    "sidechat/fork": {
      service: "sidechat",
      description: "Fork a side conversation from the source's latest stored event, a running turn included, which requires a started turn. Concurrent forks of the same source run in arrival order so numbered initial titles never collide. The child records the source as its `parentSession` with `origin: 'side'`, joins the source's Workspace, and never runs the input its source had queued: the inherited queue is canceled before the child's setup. A subagent or a side conversation cannot be the source.",
      invocation: { kind: "direct" },
      parameters: [
        {
          name: "request",
          description: "source Session and optional localized title prefix.",
          source: "json",
          codec: {
            mode: "strict",
            typeSymbol: "@davidli/dsh-lhg-btw/types#SidechatForkRequest",
            create: _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_parameter_0$schema,
            jsonSchema: { "type": "object", "properties": { "sessionId": { "type": "string" }, "titlePrefix": { "type": "string" } }, "required": ["sessionId"], "additionalProperties": true }
          },
          strictCodec: {
            mode: "strict",
            typeSymbol: "@davidli/dsh-lhg-btw/types#SidechatForkRequest",
            create: _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_parameter_0_strict$schema,
            jsonSchema: { "type": "object", "properties": { "sessionId": { "type": "string" }, "titlePrefix": { "type": "string" } }, "required": ["sessionId"], "additionalProperties": false }
          }
        }
      ],
      result: {
        mode: "strict",
        typeSymbol: "@davidli/dsh-lhg-btw/types#SidechatForkValue",
        create: _deepseek_ai_dsh_client_ui_sidechat_sidechat_fork_result$schema,
        description: "the new Session identity.",
        jsonSchema: { "type": "object", "properties": { "sessionId": { "type": "string" } }, "required": ["sessionId"], "additionalProperties": true }
      },
      sourceLocation: { "file": "packages/experimental/client-ui-sidechat/src/index.ts", "line": 73, "column": 3 }
    }
  }
}, import_zod.z);
var typert_remote_client_default = TYPERT_REMOTE;

// src/sidechat/client/mount.ts
var import_client7 = require("@deepseek-ai/dsh-client-ui-primitives/client");

// src/sidechat/client/control.ts
var import_react_dom2 = require("react-dom");
var import_client2 = require("@deepseek-ai/dsh-client-ui-primitives/client");
var import_dsh_client_store = require("@deepseek-ai/dsh-client-store");

// node_modules/@deepseek-ai/dsh-typert-protocol/lib/index.js
var import_cordis = require("@deepseek-ai/cordis");

// node_modules/@deepseek-ai/dsh-error/lib/index.js
var HarnessError = class extends Error {
  /** Stable machine-routable failure class (e.g. `RATE_LIMIT`); route on this, never by parsing `message`. */
  code;
  constructor(message, code, options) {
    super(message, options);
    this.code = code;
    this.name = new.target.name;
  }
};

// node_modules/@deepseek-ai/dsh-util-values/lib/index.js
var SIMPLE_ESCAPES = {
  '"': '"',
  "\\": "\\",
  "/": "/",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "	"
};
var CONTENT_ESCAPE = /[\\\u0000-\u001f]/u;
function isWhitespace(c) {
  return c === " " || c === "\n" || c === "\r" || c === "	";
}
function isHex(c) {
  return c >= "0" && c <= "9" || c >= "a" && c <= "f" || c >= "A" && c <= "F";
}
var PartialArguments = class PartialArguments2 {
  /** The view of a call with no arguments available. */
  static EMPTY = PartialArguments2.fromObject({});
  /**
  * View finished argument text without scanning it until a reader asks.
  * @param text - the complete argument JSON text.
  * @returns a sealed view.
  */
  static fromText(text) {
    const view = new PartialArguments2();
    view.append(text);
    view.sealed = true;
    return view;
  }
  /**
  * View an already parsed argument payload, such as a PTC dispatch object.
  * @param value - the parsed argument value.
  * @returns a sealed view; a non-object payload has no fields.
  */
  static fromObject(value) {
    const view = new PartialArguments2();
    view.object = typeof value === "object" && value !== null && !Array.isArray(value) ? value : {};
    view.sealed = true;
    return view;
  }
  /**
  * The source: text so far or a parsed object, plus whether it can still grow.
  * These are the only enumerable fields, so two views over the same source
  * compare equal structurally however far each has been read.
  */
  chunks = [];
  object;
  sealed = false;
  #ends = [];
  #size = 0;
  #consumed = 0;
  #mode = "root";
  #escape = false;
  #keyStart = 0;
  #keyEscaped = false;
  #key = "";
  #current = null;
  #nestedEnds = [];
  #nestedInString = false;
  #invalidAt;
  #invalidValue = false;
  #entries = /* @__PURE__ */ new Map();
  #order = [];
  #reads = /* @__PURE__ */ new Map();
  /** Whether this view rejects further appends; does not scan text or register reads. */
  get isSealed() {
    return this.sealed;
  }
  /** Whether indexing or a content read found invalid JSON; unread value contents are not validated. */
  get invalid() {
    this.scan();
    return this.#mode === "invalid" || this.#invalidValue;
  }
  /**
  * Retain streamed argument text without scanning or comparing observed answers.
  * @param fragment - the text following every fragment appended before.
  */
  append(fragment) {
    if (this.sealed) throw new Error("PartialArguments: cannot append to a sealed view");
    if (fragment.length === 0) return;
    this.chunks.push(fragment);
    this.#size += fragment.length;
    this.#ends.push(this.#size);
  }
  /**
  * Reconcile a streamed prefix with authoritative complete text without joining the fragments.
  * @param text - the final argument text, which replaces missing or conflicting deltas.
  * @returns this view sealed with its caches retained when every character matches; otherwise a new sealed view.
  */
  settle(text) {
    if (this.object !== void 0 || text.length !== this.#size) return PartialArguments2.fromText(text);
    let offset = 0;
    for (const chunk of this.chunks) {
      if (!text.startsWith(chunk, offset)) return PartialArguments2.fromText(text);
      offset += chunk.length;
    }
    this.chunks = text.length === 0 ? [] : [text];
    this.#ends = text.length === 0 ? [] : [text.length];
    this.sealed = true;
    return this;
  }
  /**
  * Compare observed answers and advance their publication baseline. Unread views remain unscanned.
  * @returns whether any observed answer changed since its first read or the preceding refresh.
  */
  refresh() {
    if (this.#reads.size === 0) return false;
    this.scan();
    let changed = false;
    let completions = false;
    for (const read of this.#reads.values()) {
      if (read.completion) {
        completions = true;
        continue;
      }
      changed = this.refreshRead(read) || changed;
    }
    if (completions) {
      for (const read of this.#reads.values()) if (read.completion) changed = this.refreshRead(read) || changed;
    }
    if (this.sealed) this.#reads.clear();
    return changed;
  }
  refreshRead(read) {
    const now = read.answer();
    if (Object.is(now, read.last)) return false;
    read.last = now;
    return true;
  }
  /**
  * Check whether no further fields can arrive.
  * @returns whether the outer object closed, indexing failed, or the view is sealed; unread values are not validated.
  */
  closed() {
    return this.remember("closed", "", () => this.closedNow());
  }
  /**
  * List discovered fields in first-appearance order.
  * @returns top-level keys seen so far, in first-appearance order.
  */
  keys() {
    return this.remember("keys", "", () => this.keysNow(), (keys) => keys.length);
  }
  /**
  * Check whether a top-level field has appeared.
  * @param key - argument name.
  * @returns whether the field has appeared (a string opened or another value began).
  */
  has(key) {
    return this.remember("has", key, () => this.hasNow(key));
  }
  /**
  * Check whether a field's closing delimiter has arrived, without validating its contents.
  * @param key - argument name.
  * @returns whether its delimiter arrived and no content reader has reported an error for this value.
  */
  complete(key) {
    return this.remember("complete", key, () => this.completeNow(key));
  }
  /**
  * Read string length without materializing its text.
  * @param key - argument name.
  * @param options - change granularity for a streaming string.
  * @returns decoded UTF-16 length of the string field so far; undefined when absent or not a string.
  */
  stringLength(key, options) {
    const step = Math.max(1, Math.floor(options?.step ?? 1));
    const offset = options?.offset ?? 0;
    return this.remember(`length:${step}:${offset}`, key, () => this.lengthNow(key), (length) => length === void 0 ? void 0 : Math.ceil((length + offset) / step));
  }
  /**
  * Check a string against a decoded UTF-16 length limit without materializing it.
  * @param key - argument name.
  * @param maxLength - decoded UTF-16 limit, floored to at least zero.
  * @returns whether the string is longer than the limit; false when absent or not a string.
  */
  stringExceeds(key, maxLength) {
    const limit = Math.max(0, Math.floor(maxLength));
    return this.remember(`exceeds:${limit}`, key, () => (this.lengthNow(key, limit + 1) ?? 0) > limit);
  }
  /**
  * Read a decoded string, including a streaming prefix.
  * @param key - argument name.
  * @returns the string field's decoded text so far; undefined when absent or not a string.
  */
  text(key) {
    return this.remember("text", key, () => this.textNow(key));
  }
  /**
  * Read at most the first decoded UTF-16 units of a string.
  * @param key - argument name.
  * @param maxLength - maximum decoded UTF-16 length, floored to at least one.
  * @returns the bounded string prefix; undefined when absent or not a string.
  */
  textPrefix(key, maxLength) {
    const limit = Math.max(1, Math.floor(maxLength));
    return this.remember(`prefix:${limit}`, key, () => this.textPrefixNow(key, limit));
  }
  /**
  * Read a completed non-string argument.
  * @param key - argument name.
  * @returns the parsed non-string value once it closed; undefined while open, absent, or a string.
  */
  value(key) {
    return this.remember("value", key, () => this.valueNow(key));
  }
  /** Answer a question and, on a streaming view, remember it for change detection. */
  remember(kind, key, read, comparison) {
    this.scan();
    const result = read();
    if (!this.sealed) {
      const id = `${kind}/${key}`;
      if (!this.#reads.has(id)) this.#reads.set(id, {
        completion: kind === "complete",
        answer: comparison === void 0 ? read : () => comparison(read()),
        last: comparison === void 0 ? result : comparison(result)
      });
    }
    return result;
  }
  closedNow() {
    return this.sealed || this.#mode === "closed" || this.#mode === "invalid";
  }
  keysNow() {
    return this.object === void 0 ? this.#order : Object.keys(this.object);
  }
  hasNow(key) {
    return this.object === void 0 ? this.#entries.has(key) : Object.hasOwn(this.object, key);
  }
  completeNow(key) {
    if (this.object !== void 0) return Object.hasOwn(this.object, key);
    const entry = this.#entries.get(key);
    return entry !== void 0 && entry.end >= 0 && (entry.kind === "string" ? entry.invalidAt === void 0 : !entry.invalid);
  }
  lengthNow(key, limit = Number.POSITIVE_INFINITY) {
    if (this.object !== void 0) {
      const field = Object.hasOwn(this.object, key) ? this.object[key] : void 0;
      return typeof field === "string" ? field.length : void 0;
    }
    const entry = this.#entries.get(key);
    if (entry?.kind !== "string") return void 0;
    if (entry.text !== void 0 && entry.text.at === entry.end) return entry.text.length;
    const read = entry.length ??= {
      at: entry.start,
      length: 0,
      text: ""
    };
    this.readString(entry, read, limit, false);
    return read.length;
  }
  textNow(key) {
    if (this.object !== void 0) {
      const field = Object.hasOwn(this.object, key) ? this.object[key] : void 0;
      return typeof field === "string" ? field : void 0;
    }
    const entry = this.#entries.get(key);
    if (entry?.kind !== "string") return void 0;
    if (entry.text === void 0 && entry.end >= 0 && entry.needsDecoding && entry.invalidAt === void 0) {
      let text;
      try {
        text = JSON.parse(`"${this.slice(entry.start, entry.end)}"`);
      } catch (_error) {
      }
      if (text !== void 0) entry.text = {
        at: entry.end,
        length: text.length,
        text
      };
    }
    const read = entry.text ??= {
      at: entry.start,
      length: 0,
      text: ""
    };
    this.readString(entry, read, Number.POSITIVE_INFINITY, true);
    return read.text;
  }
  textPrefixNow(key, maxLength) {
    if (this.object !== void 0) {
      const field = Object.hasOwn(this.object, key) ? this.object[key] : void 0;
      return typeof field === "string" ? field.slice(0, maxLength) : void 0;
    }
    const entry = this.#entries.get(key);
    if (entry?.kind !== "string") return void 0;
    const prefixes = entry.prefixes ??= /* @__PURE__ */ new Map();
    let read = prefixes.get(maxLength);
    if (read === void 0) {
      read = {
        at: entry.start,
        length: 0,
        text: ""
      };
      prefixes.set(maxLength, read);
    }
    this.readString(entry, read, maxLength, true);
    return read.text;
  }
  valueNow(key) {
    if (this.object !== void 0) {
      if (!Object.hasOwn(this.object, key)) return void 0;
      const field = this.object[key];
      return typeof field === "string" ? void 0 : field;
    }
    const entry = this.#entries.get(key);
    if (entry?.kind !== "value" || entry.end < 0 || entry.invalid) return void 0;
    if (entry.parsed === void 0) try {
      entry.parsed = JSON.parse(this.slice(entry.start, entry.end));
    } catch (_error) {
      entry.invalid = true;
      this.#invalidValue = true;
    }
    return entry.parsed;
  }
  chunkAt(at) {
    let low = 0;
    let high = this.#ends.length;
    while (low < high) {
      const mid = low + high >>> 1;
      if (this.#ends[mid] <= at) low = mid + 1;
      else high = mid;
    }
    return low;
  }
  /** Materialize only a requested range, never the cumulative source. */
  slice(start, end) {
    if (start >= end) return "";
    const first = this.chunkAt(start);
    const last = this.chunkAt(end - 1);
    const base = first === 0 ? 0 : this.#ends[first - 1];
    if (first === last) return this.chunks[first].slice(start - base, end - base);
    const parts = [this.chunks[first].slice(start - base)];
    for (let i = first + 1; i < last; i++) parts.push(this.chunks[i]);
    parts.push(this.chunks[last].slice(0, end - this.#ends[last - 1]));
    return parts.join("");
  }
  readString(entry, read, limit, materialize) {
    const end = Math.min(entry.end < 0 ? this.#consumed : entry.end, entry.invalidAt ?? Number.POSITIVE_INFINITY, this.#invalidAt ?? Number.POSITIVE_INFINITY);
    if (!entry.needsDecoding) {
      const length = Math.min(end - read.at, limit - read.length);
      if (length <= 0) return;
      if (materialize) read.text += this.slice(read.at, read.at + length);
      read.at += length;
      read.length += length;
      return;
    }
    let chunkIndex = this.chunkAt(read.at);
    while (read.at < end && read.length < limit) {
      const base = chunkIndex === 0 ? 0 : this.#ends[chunkIndex - 1];
      const chunk = this.chunks[chunkIndex];
      const remaining = chunk.slice(read.at - base, Math.min(chunk.length, end - base));
      const boundary = remaining.search(CONTENT_ESCAPE);
      const length = Math.min(boundary < 0 ? remaining.length : boundary, limit - read.length);
      if (length > 0) {
        if (materialize) read.text += remaining.slice(0, length);
        read.at += length;
        read.length += length;
        if (read.at === base + chunk.length) chunkIndex++;
        continue;
      }
      const type = remaining.length > 1 ? remaining[1] : read.at + 1 < end ? this.chunks[chunkIndex + 1][0] : void 0;
      let decoded;
      let width = 2;
      if (remaining[0] === "\\" && type === void 0 && entry.end < 0) return;
      if (remaining[0] === "\\" && type === "u") {
        const hex = this.slice(read.at + 2, Math.min(end, read.at + 6));
        let valid = true;
        for (let i = 0; i < hex.length; i++) if (!isHex(hex[i])) valid = false;
        if (valid) {
          if (hex.length < 4 && entry.end < 0) return;
          if (hex.length === 4) decoded = String.fromCharCode(Number.parseInt(hex, 16));
        }
        width = 6;
      } else if (remaining[0] === "\\" && type !== void 0) decoded = SIMPLE_ESCAPES[type];
      if (decoded === void 0) {
        entry.invalidAt = read.at;
        this.#invalidValue = true;
        return;
      }
      if (materialize) read.text += decoded;
      read.length++;
      read.at += width;
      while (chunkIndex < this.chunks.length && read.at >= this.#ends[chunkIndex]) chunkIndex++;
    }
  }
  /** Locate new field ranges without decoding or parsing their contents. */
  scan() {
    if (this.object !== void 0 || this.#consumed === this.#size) return;
    for (let i = this.chunkAt(this.#consumed); i < this.chunks.length && this.#invalidAt === void 0; i++) {
      const pending = this.chunks[i];
      const base = i === 0 ? 0 : this.#ends[i - 1];
      for (let index = this.#consumed - base; index < pending.length && this.#mode !== "invalid"; index++) {
        if (this.#mode === "string" || this.#mode === "nested" && this.#nestedInString) {
          const end = this.stringBoundary(pending, index);
          this.#consumed += end - index;
          index = end;
          if (index === pending.length) break;
        }
        this.step(pending[index], this.#consumed);
        this.#consumed++;
      }
    }
  }
  /** Only raw quotes and their preceding backslash runs can terminate a string. */
  stringBoundary(fragment, start) {
    let at = start;
    while (true) {
      const quote = fragment.indexOf('"', at);
      const end = quote < 0 ? fragment.length : quote;
      if (this.#mode === "string") {
        const entry = this.#current;
        if (!entry.needsDecoding && CONTENT_ESCAPE.test(fragment.slice(at, end))) entry.needsDecoding = true;
      }
      let slashStart = end;
      while (slashStart > at && fragment[slashStart - 1] === "\\") slashStart--;
      const escaped = (end - slashStart) % 2 === 1 !== (slashStart === at && this.#escape);
      this.#escape = quote < 0 && escaped;
      if (quote < 0 || !escaped) return end;
      at = quote + 1;
    }
  }
  step(c, at) {
    switch (this.#mode) {
      case "root":
        if (isWhitespace(c)) return;
        if (c === "{") {
          this.#mode = "key-or-end";
          return;
        }
        this.fail();
        return;
      case "key-or-end":
        if (isWhitespace(c)) return;
        if (c === "}") {
          this.#mode = "closed";
          return;
        }
        if (c === '"') {
          this.beginKey(at);
          return;
        }
        this.fail();
        return;
      case "key-only":
        if (isWhitespace(c)) return;
        if (c === '"') {
          this.beginKey(at);
          return;
        }
        this.fail();
        return;
      case "key":
        this.stepKey(c, at);
        return;
      case "colon":
        if (isWhitespace(c)) return;
        if (c === ":") {
          this.#mode = "value";
          return;
        }
        this.fail();
        return;
      case "value":
        this.beginValue(c, at);
        return;
      case "string": {
        const entry = this.#current;
        entry.end = at;
        this.#current = null;
        this.#mode = "comma-or-end";
        return;
      }
      case "scalar":
        this.stepScalar(c, at);
        return;
      case "nested":
        this.stepNested(c, at);
        return;
      case "comma-or-end":
        if (isWhitespace(c)) return;
        if (c === ",") {
          this.#mode = "key-only";
          return;
        }
        if (c === "}") {
          this.#mode = "closed";
          return;
        }
        this.fail();
        return;
      case "closed":
        if (isWhitespace(c)) return;
        this.fail();
        return;
      /* v8 ignore next 2 -- scan() stops stepping once the view is invalid. */
      case "invalid":
        return;
      /* v8 ignore next 2 -- Every scanner mode has a handler above. */
      default:
        assertNever(this.#mode);
    }
  }
  fail() {
    this.#invalidAt = this.#consumed;
    this.#mode = "invalid";
    this.#current = null;
  }
  beginKey(at) {
    this.#mode = "key";
    this.#keyStart = at + 1;
    this.#keyEscaped = false;
    this.#escape = false;
  }
  stepKey(c, at) {
    if (c < " ") {
      this.fail();
      return;
    }
    if (this.#escape) {
      this.#escape = false;
      return;
    }
    if (c === "\\") {
      this.#escape = true;
      this.#keyEscaped = true;
      return;
    }
    if (c !== '"') return;
    const raw = this.slice(this.#keyStart, at);
    if (this.#keyEscaped) try {
      this.#key = JSON.parse(`"${raw}"`);
    } catch (_error) {
      this.fail();
      return;
    }
    else this.#key = raw;
    this.#mode = "colon";
  }
  open(entry) {
    if (!this.#entries.has(this.#key)) this.#order.push(this.#key);
    this.#entries.set(this.#key, entry);
    this.#current = entry;
  }
  beginValue(c, at) {
    if (isWhitespace(c)) return;
    if (c === '"') {
      this.open({
        kind: "string",
        start: at + 1,
        end: -1,
        needsDecoding: false,
        invalidAt: void 0,
        length: void 0,
        text: void 0,
        prefixes: void 0
      });
      this.#escape = false;
      this.#mode = "string";
      return;
    }
    if (c === "}" || c === "," || c === ":" || c === "]") {
      this.fail();
      return;
    }
    this.open({
      kind: "value",
      start: at,
      end: -1,
      parsed: void 0,
      invalid: false
    });
    if (c === "{" || c === "[") {
      this.#mode = "nested";
      this.#nestedEnds = [c === "{" ? "}" : "]"];
      this.#nestedInString = false;
      this.#escape = false;
      return;
    }
    this.#mode = "scalar";
  }
  stepScalar(c, at) {
    if (c !== "," && c !== "}" && !isWhitespace(c)) return;
    this.closeValue(at);
    this.#mode = c === "," ? "key-only" : c === "}" ? "closed" : "comma-or-end";
  }
  stepNested(c, at) {
    if (this.#nestedInString) {
      this.#nestedInString = false;
      return;
    }
    if (c === '"') {
      this.#nestedInString = true;
      return;
    }
    if (c === "{" || c === "[") {
      this.#nestedEnds.push(c === "{" ? "}" : "]");
      return;
    }
    if (c === "}" || c === "]") {
      if (this.#nestedEnds.pop() !== c) {
        this.fail();
        return;
      }
      if (this.#nestedEnds.length === 0) {
        this.closeValue(at + 1);
        this.#mode = "comma-or-end";
      }
    }
  }
  closeValue(end) {
    const entry = this.#current;
    entry.end = end;
    this.#current = null;
  }
};
function assertNever(value, context) {
  const rendered = JSON.stringify(value) ?? String(value);
  throw new Error(`unreachable variant${context ? ` in ${context}` : ""}: ${rendered}`);
}

// node_modules/@deepseek-ai/dsh-typert-protocol/lib/index.js
var RemoteError = class extends HarnessError {
  code;
  details;
  /** Structural marker: cross-realm/bundle identification never uses instanceof. */
  isDSHRemoteError = true;
  /**
  * @param code - stable failure code declared in {@link RemoteErrorDetailsMap}.
  * @param message - human diagnostic carried across the wire.
  * @param details - structured payload typed by the code.
  * @param options - standard Error options (`cause` survives in-process only).
  */
  constructor(code, message, details, options) {
    super(message, code, options);
    this.code = code;
    this.details = details;
    this.name = "RemoteError";
  }
};
function remoteErrorOf(value) {
  if (typeof value === "object" && value !== null && value.isDSHRemoteError === true && typeof value.code === "string") return value;
}
var TYPERT_OWNED_VALUE = Symbol.for("dsh.typert.owned-value");

// src/sidechat/client/resource.ts
var SIDECHAT_ADDRESS = "dsh-resource://sidechat/session/";
var SIDECHAT_TAB_KIND = "lhg-sidechat";
function sidechatAddress(id) {
  return `${SIDECHAT_ADDRESS}${encodeURIComponent(id)}`;
}
function parseSidechatAddress(address) {
  if (!address.startsWith(SIDECHAT_ADDRESS)) return void 0;
  const encoded = address.slice(SIDECHAT_ADDRESS.length);
  if (encoded === "" || /[/?#]/u.test(encoded)) return void 0;
  try {
    return decodeURIComponent(encoded);
  } catch (_invalidEncoding) {
    return void 0;
  }
}
function sidechatResourceProvider(sessions, uiConversation, archive) {
  return {
    protocol: "sidechat",
    async *open(address, { signal }) {
      const id = parseSidechatAddress(address);
      if (id === void 0) {
        yield { ok: false, error: new RemoteError("gateway/bad-request", `sidechat: invalid resource address "${address}"`, {}) };
        return;
      }
      if (signal.aborted) return;
      if (archive?.isArchived(id) === true) {
        queueMicrotask(() => {
          if (!signal.aborted) archive.onArchived(id);
        });
        return;
      }
      let reference;
      try {
        reference = sessions.retain(id, { source: "sidechat", facets: { conversation: true }, signal });
      } catch (error) {
        yield { ok: false, error: remoteErrorOf(error) ?? new RemoteError("gateway/internal", error instanceof Error ? error.message : String(error), {}) };
        return;
      }
      const conversation = uiConversation.binding(reference.binding);
      signal.addEventListener("abort", () => {
        conversation.setInheritedHistoryFolded(false);
      }, { once: true });
      try {
        conversation.setInheritedHistoryFolded(true);
        yield { ok: true, value: reference };
        await new Promise((resolve) => {
          if (signal.aborted) resolve();
          else signal.addEventListener("abort", () => {
            resolve();
          }, { once: true });
        });
      } finally {
        reference.release();
      }
    }
  };
}

// src/sidechat/client/control.ts
function activeSessionRefusal(reason) {
  if (!(reason instanceof Error) || reason.name !== "WorkspaceArchiveError") return void 0;
  const { rpcError } = reason;
  return rpcError.code === "workspace/session-active" ? rpcError.details.activity : void 0;
}
var SidechatControl = class {
  /**
   * @param ctx - Client Remote, Session, Workspace and right-Sidebar services.
   * @param t - localized `sidechat` translator.
   */
  constructor(ctx, t) {
    this.ctx = ctx;
    this.t = t;
  }
  /** Latest outcome notice, retained across conversation navigation until dismissed. */
  notice = (0, import_dsh_client_store.createSnapshotStore)(null);
  /** Active rename modal target, or null while closed. */
  renameTarget = (0, import_dsh_client_store.createSnapshotStore)(null);
  /** Active stop-and-archive confirmation target, or null while closed. */
  archiveConfirm = (0, import_dsh_client_store.createSnapshotStore)(null);
  // Unsent children have no Host activity record yet. Keep only their IDs in this window.
  draftTabs = (0, import_dsh_client_store.createSnapshotStore)(/* @__PURE__ */ new Set());
  serial = 0;
  closed = false;
  /** Waits for the Host's announcement of a created child, released at disposal. */
  waiting = /* @__PURE__ */ new Set();
  /** Closed tab owners accumulated while a local archive request is in flight, keyed by archived child Session. */
  pendingArchive = /* @__PURE__ */ new Map();
  /**
   * Fork through `sidechat.fork`, which cuts at the source's latest event, a running Turn included, and open the
   * child in the right Sidebar of the Session on screen. A subagent source reports that it cannot start a side
   * conversation: its child would inherit the delegated approval policy and preset without the delegation
   * itself. A side conversation reports the same: side conversations do not nest, so a side conversation's
   * source is the main conversation that lists it. The Host refuses both sources as well. It also refuses a
   * source without a started Turn, which the notice reports as having no started turn. The child records
   * `origin: 'side'`, which keeps it out of the left Sidebar, and receives a localized initial title from the
   * Host (`title` for the first side conversation, `title (1)` and up for subsequent ones). When `initialQuote` is
   * supplied, its trimmed text is pre-inserted as an atomic quote block into the new side conversation's composer
   * draft before the tab opens.
   * @param sessionId - source conversation.
   * @param placement - optional right-Sidebar pane and tab replacement (or deferred resolver) for Start card and shortcut launches.
   * @param initialQuote - optional selected transcript text to quote into the child's draft.
   * @returns whether the fork request was accepted.
   */
  fork(sessionId, placement, initialQuote) {
    if (this.closed) return false;
    const trimmedQuote = initialQuote?.trim();
    if (initialQuote !== void 0 && trimmedQuote === "") return false;
    const main = this.ctx.sidebarRight.mounted.getSnapshot();
    if (main === void 0) {
      this.ctx.logger.warn("Side conversation not created: no conversation is on screen");
      return false;
    }
    const origin = this.ctx.sessions.list.getSnapshot().byId[sessionId]?.origin;
    if (origin === "subagent" || origin === "side") {
      this.publish({ key: origin === "subagent" ? "subagentSource" : "sideSource" });
      return false;
    }
    void this.create(sessionId, main, placement, trimmedQuote);
    return true;
  }
  /**
   * Fork the Session of a captured shortcut target into a side conversation, replacing a Start (guide) tab when the
   * target points at one and targeting its docked pane if that pane remains current when the fork response arrives.
   * @param target - live sidebar target captured when the shortcut resolved.
   */
  forkFromTarget(target) {
    if (!this.ctx.sidebarRight.isTargetCurrent(target)) return;
    const tab = target.tabId === void 0 ? void 0 : this.ctx.sidebarRight.tabsIn(target.sessionId).find((candidate) => candidate.id === target.tabId);
    const guideTabId = tab?.kind === "guide" ? tab.id : void 0;
    this.fork(target.sessionId, () => {
      if (guideTabId !== void 0) return { replaceTab: guideTabId };
      return target.host === "dock" && this.ctx.sidebarRight.isTargetCurrent(target) ? { paneId: target.paneId } : {};
    });
  }
  /**
   * Quote a side conversation's finalized assistant reply into its source main conversation's composer draft,
   * exiting right-Sidebar fullscreen when active, after opening the source in the main area first when it is not
   * currently displayed there.
   * @param sideSessionId - side conversation supplying the reply.
   * @param text - assistant prose to insert.
   * @returns whether the source conversation's draft accepted the reply.
   */
  insertIntoMain(sideSessionId, text) {
    const trimmed = text.trim();
    if (this.closed || trimmed === "") return false;
    const list = this.ctx.sessions.list.getSnapshot();
    const side = list.byId[sideSessionId];
    const parentId = side?.origin === "side" ? side.parentId : void 0;
    if (parentId === void 0 || list.byId[parentId] === void 0 || this.ctx.workspaces.list.getSnapshot().archivedSessionIds.includes(parentId)) {
      this.publish({ key: "insertUnavailable" });
      return false;
    }
    if (this.ctx.sidebarRight.mounted.getSnapshot() !== parentId || this.ctx.sessions.binding(parentId) === void 0) {
      (0, import_react_dom2.flushSync)(() => {
        this.ctx.uiWorkspace.openSession(parentId);
      });
    }
    const binding = this.ctx.sessions.binding(parentId);
    if (binding === void 0) {
      this.publish({ key: "insertUnavailable" });
      return false;
    }
    const input = this.ctx.conversation.input.for(binding.ctx);
    if (!input.insertQuote(trimmed)) {
      this.publish({ key: "insertUnavailable" });
      return false;
    }
    if (this.ctx.sidebarRight.isFullscreen()) {
      this.ctx.sidebarRight.exitFullscreen();
    }
    return true;
  }
  /**
   * Open the rename dialog seeded with the side conversation's persisted title.
   * @param target - captured row target.
   */
  requestRename(target) {
    this.renameTarget.set({ sessionId: target.sessionId, title: target.title });
  }
  /** Close the rename dialog without mutating the Session. */
  closeRename() {
    this.renameTarget.set(null);
  }
  /**
   * Persist a new title for a side conversation through `session.rename`.
   * @param sessionId - side conversation to rename.
   * @param title - trimmed non-empty title.
   * @throws {RemoteError} The failure returned by `session.rename`.
   */
  async rename(sessionId, title) {
    const result = await this.ctx.remote.session.rename({ sessionId, title });
    if (!result.ok) throw result.error;
  }
  /**
   * Copy a side conversation's Session ID to the system clipboard and announce the outcome.
   * @param sessionId - side conversation whose ID is copied.
   */
  async copySessionId(sessionId) {
    const copied = await (0, import_client2.writeClipboard)(sessionId);
    if (this.closed) return;
    this.publish(copied ? { key: "sessionIdCopied", tone: "success" } : { key: "sessionIdCopyFailed" });
  }
  /**
   * Close open Sidebar tabs for an archived side conversation while the control remains active.
   * @param sessionId - archived side conversation whose tabs should close.
   */
  closeArchivedTab(sessionId) {
    if (this.closed) return;
    this.closeOpenTabs(sessionId);
  }
  /**
   * Inspect the composer before the Sidebar releases its binding. Only ask the Host to
   * check for unused history when the child has no unsent input.
   * @param ownerSessionId - Session owning the closing right-Sidebar tab.
   * @param tab - closing tab record.
   */
  closeTab(ownerSessionId, tab) {
    const childId = parseSidechatAddress(tab.contentId);
    if (childId === void 0 || this.closed) return;
    const row = this.ctx.sessions.list.getSnapshot().byId[childId];
    if (row?.origin !== "side") return;
    const binding = this.ctx.sessions.binding(childId);
    const state = binding && this.ctx.conversation.input.for(binding.ctx).state.getSnapshot();
    const keep = !state || state.draft.length > 0 || state.attachmentIds.length > 0 || state.occurrences.length > 0 || state.phase !== "plain";
    const current = this.draftTabs.getSnapshot();
    if (keep !== current.has(childId)) {
      const next = new Set(current);
      if (keep) next.add(childId);
      else next.delete(childId);
      this.draftTabs.set(next);
    }
    if (keep || !this.canAutoArchive(childId, ownerSessionId, tab.id)) return;
    void this.archiveUnused(childId);
  }
  /**
   * Close open Sidebar tabs whose side conversation is in `workspaces.list`'s archive set, whether archived in this
   * window, in another window, or before reload. Closing is deferred to a microtask so an outer Sidebar layout commit
   * finishes reconciling its occurrences before `closeIn` re-enters it.
   * @returns the subscription disposer.
   */
  watchArchivedTabs() {
    let scheduled = false;
    let active = true;
    const flush = () => {
      scheduled = false;
      if (!active || this.closed) return;
      const { archivedSessionIds, deletingSessionIds } = this.ctx.workspaces.list.getSnapshot();
      const archived = /* @__PURE__ */ new Set([...archivedSessionIds, ...deletingSessionIds]);
      if (archived.size === 0) return;
      const targets = /* @__PURE__ */ new Set();
      for (const entry of this.ctx.sidebarRight.openTabs.getSnapshot()) {
        const childId = parseSidechatAddress(entry.contentId);
        if (childId !== void 0 && archived.has(childId)) targets.add(childId);
      }
      for (const childId of targets) this.closeOpenTabs(childId);
    };
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(flush);
    };
    schedule();
    const offWorkspaces = this.ctx.workspaces.list.subscribe(schedule);
    const offOpenTabs = this.ctx.sidebarRight.openTabs.subscribe(schedule);
    return () => {
      active = false;
      offOpenTabs();
      offWorkspaces();
    };
  }
  /**
   * Archive a side conversation and close its open Sidebar tabs in mounted Sessions; if the Host reports running
   * work, open the stop-and-archive confirmation instead.
   * @param target - captured row target.
   */
  archive(target) {
    this.archiveAndCloseTabs(target.sessionId, "archived").catch((reason) => {
      if (this.closed) return;
      const activity = activeSessionRefusal(reason);
      if (activity !== void 0) {
        const displayTitle = this.ctx.sessions.list.getSnapshot().byId[target.sessionId]?.displayTitle ?? target.displayTitle;
        this.archiveConfirm.set({ sessionId: target.sessionId, displayTitle, activity });
        return;
      }
      this.ctx.logger.error("Side conversation archive failed", reason);
      this.publish({ key: "archiveFailed" });
    });
  }
  /** Close the stop-and-archive confirmation without archiving. */
  closeArchiveConfirm() {
    this.archiveConfirm.set(null);
  }
  /**
   * Stop running work on the side conversation, archive it, close its open Sidebar tabs in mounted Sessions, and
   * offer Undo.
   * @param sessionId - side conversation to stop and archive.
   */
  async stopAndArchive(sessionId) {
    await this.archiveAndCloseTabs(sessionId, "stoppedAndArchived", true);
  }
  /**
   * Restore an archived side conversation and reopen any Sidebar tabs closed when it was archived.
   * @param sessionId - archived side conversation to restore.
   * @param reopenIn - parent Sessions whose open side tab was closed on archive.
   */
  undoArchive(sessionId, reopenIn = []) {
    this.ctx.uiWorkspace.unarchiveSession(sessionId).then(() => {
      if (this.closed) return;
      const address = sidechatAddress(sessionId);
      for (const ownerId of reopenIn) this.ctx.sidebarRight.openResourceIn(ownerId, address, { kind: SIDECHAT_TAB_KIND });
    }).catch((reason) => {
      if (this.closed) return;
      this.ctx.logger.error("Side conversation unarchive failed", reason);
      this.publish({ key: "unarchiveFailed" });
    });
  }
  async archiveAndCloseTabs(sessionId, key, stopActivity) {
    const reopened = /* @__PURE__ */ new Set();
    this.pendingArchive.set(sessionId, reopened);
    try {
      await (stopActivity === true ? this.ctx.uiWorkspace.archiveSession(sessionId, { stopActivity: true }) : this.ctx.uiWorkspace.archiveSession(sessionId));
      if (this.closed) return;
      this.closeOpenTabs(sessionId);
      this.publish({ key, tone: "success", holdMs: 6e3, undoSessionId: sessionId, reopenIn: [...reopened] });
    } finally {
      this.pendingArchive.delete(sessionId);
    }
  }
  closeOpenTabs(sessionId) {
    const address = sidechatAddress(sessionId);
    const tracked = this.pendingArchive.get(sessionId);
    for (const entry of this.ctx.sidebarRight.openTabs.getSnapshot()) {
      if (entry.contentId !== address) continue;
      this.ctx.sidebarRight.closeIn(entry.sessionId, entry.tabId);
      const stillOpen = this.ctx.sidebarRight.openTabs.getSnapshot().some((current) => current.sessionId === entry.sessionId && current.tabId === entry.tabId);
      if (!stillOpen && tracked !== void 0) tracked.add(entry.sessionId);
    }
  }
  canAutoArchive(childId, closingOwnerId, closingTabId) {
    if (this.closed || this.pendingArchive.has(childId)) return false;
    const { archivedSessionIds, deletingSessionIds } = this.ctx.workspaces.list.getSnapshot();
    if (archivedSessionIds.includes(childId) || deletingSessionIds.includes(childId)) return false;
    if (this.ctx.sidebarRight.mounted.getSnapshot() === childId) return false;
    const row = this.ctx.sessions.list.getSnapshot().byId[childId];
    if (row?.origin !== "side" || row.running) return false;
    if (!this.ctx.remoteAccess.source("session", childId, "sidechat/archiveUnused").getSnapshot() || !this.ctx.remoteAccess.source("session", childId, "workspace/archiveSession").getSnapshot()) {
      return false;
    }
    const address = sidechatAddress(childId);
    return !this.ctx.sidebarRight.openTabs.getSnapshot().some(
      (entry) => entry.contentId === address && !(entry.sessionId === closingOwnerId && entry.tabId === closingTabId)
    );
  }
  async archiveUnused(childId) {
    await Promise.resolve();
    if (!this.canAutoArchive(childId)) return;
    const result = await this.ctx.remote.sidechat.archiveUnused({ sessionId: childId });
    if (!result.ok && !this.closed) {
      this.ctx.logger.warn("Side conversation auto-archive on close failed", result.error);
    }
  }
  /**
   * Stop publishing results; an operation already issued settles on the Host without further effect here.
   * The owning scope is released with this call, so a Remote response that lands afterwards touches nothing on it.
   */
  dispose() {
    this.closed = true;
    this.renameTarget.set(null);
    this.archiveConfirm.set(null);
    for (const release of this.waiting) release();
  }
  /** Clear the displayed notice. */
  dismiss() {
    this.notice.set(null);
  }
  publish(fields) {
    this.notice.set({ serial: ++this.serial, ...fields });
  }
  async create(sessionId, main, placement, initialQuote) {
    const result = await this.ctx.remote.sidechat.fork({ sessionId, titlePrefix: this.t("title") });
    if (this.closed) return;
    if (result.ok) {
      await this.open(result.value.sessionId, main, placement, initialQuote);
      return;
    }
    const { error } = result;
    if (error.code === "session/workspace-attach-failed") {
      this.ctx.logger.error("Side conversation setup failed after creation", error);
      await this.open(error.details.sessionId, main, placement, initialQuote);
      return;
    }
    const unavailable = error.code === "session/fork-unavailable";
    this.publish({ key: unavailable ? "noTurn" : "createFailed" });
    if (!unavailable) this.ctx.logger.error("Side conversation creation failed", error);
  }
  /** Open the forked child once the Client lists it, seeding any initial quote before `openResourceIn` pins the tab. */
  async open(childId, main, placement, initialQuote) {
    await this.listed(childId);
    if (this.closed) return;
    const options = { kind: SIDECHAT_TAB_KIND, ...typeof placement === "function" ? placement() : placement };
    let reference;
    try {
      if (initialQuote !== void 0) {
        reference = this.ctx.sessions.retain(childId, { source: "sidechat", facets: { conversation: true }, connection: false });
        this.ctx.conversation.input.for(reference.binding.ctx).insertQuote(initialQuote);
      }
      this.ctx.sidebarRight.openResourceIn(main, sidechatAddress(childId), options);
    } finally {
      reference?.release();
    }
  }
  /**
   * Wait until the Client lists the child, which the tab's `retain` requires. The Host announces the child over its
   * event stream, which has no order against the fork response, so the announcement, or a list refresh after it,
   * may land after the response; disposal releases the wait.
   */
  listed(childId) {
    const { list } = this.ctx.sessions;
    if (list.getSnapshot().byId[childId] !== void 0) return Promise.resolve();
    return new Promise((resolve) => {
      const release = () => {
        unsubscribe();
        this.waiting.delete(release);
        resolve();
      };
      const unsubscribe = list.subscribe(() => {
        if (list.getSnapshot().byId[childId] !== void 0) release();
      });
      this.waiting.add(release);
    });
  }
};

// src/sidechat/client/guide.tsx
var import_react4 = require("react");
var import_client3 = require("@deepseek-ai/dsh-client-ui-primitives/client");

// src/sidechat/client/views.module.css
var views_default = {
  root: "views_root",
  notice: "views_notice",
  titleIcon: "views_titleIcon",
  guideEntry: "views_guideEntry",
  guideIcon: "views_guideIcon",
  guideText: "views_guideText",
  guideTitle: "views_guideTitle",
  guideDescription: "views_guideDescription",
  selectionAction: "views_selectionAction",
  assistantAction: "views_assistantAction",
  dialogInput: "views_dialogInput",
  dialogError: "views_dialogError",
  dialogStatus: "views_dialogStatus",
  dangerAction: "views_dangerAction",
  activityList: "views_activityList"
};

// src/sidechat/client/guide.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var SIDECHAT_SHORTCUT_ID = "sidechat.new";
function SidechatGuideArtwork({ size = 36, className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("svg", { width: size, height: size, className, "aria-hidden": "true", viewBox: "0 0 36 36", fill: "none", xmlns: "http://www.w3.org/2000/svg", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12.1154 15.1442H22.5", stroke: "#708FF8", strokeWidth: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12.1154 19.0385H17.3077", stroke: "#708FF8", strokeWidth: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "path",
      {
        d: "M7.5646 22.9322C6.2086 20.5832 5.7469 17.8234 6.2644 15.161C6.782 12.4986 8.2439 10.1128 10.3812 8.4428C12.5184 6.7729 15.187 5.9313 17.8955 6.0731C20.6041 6.2148 23.1703 7.3303 25.1216 9.2141C27.073 11.0982 28.278 13.6241 28.5146 16.3264C28.7512 19.0287 28.0033 21.7255 26.4089 23.9201C24.8144 26.1147 22.4808 27.6593 19.8376 28.2693C17.6308 28.7787 15.3324 28.6079 13.2398 27.7963C12.4113 27.4751 11.7162 26.8146 10.8434 26.6474C9.8202 26.4517 8.5713 26.9299 6.9883 28.2693",
        stroke: "#708FF8",
        strokeWidth: "2"
      }
    )
  ] });
}
function SidechatGuideEntry({
  sessionId,
  kind,
  title,
  description,
  useTabInfo,
  useShortcuts,
  openFromGuide
}) {
  const shortcut = useShortcuts((entries) => entries.find((entry) => entry.id === SIDECHAT_SHORTCUT_ID));
  const { tab } = useTabInfo();
  const onPick = (0, import_react4.useCallback)(() => {
    openFromGuide(sessionId, { replaceTab: tab.id });
  }, [openFromGuide, sessionId, tab.id]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "button",
    {
      type: "button",
      className: views_default.guideEntry,
      "data-sidebar-right-guide-entry": kind,
      "aria-keyshortcuts": shortcut?.aria,
      onClick: onPick,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: views_default.guideIcon, "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SidechatGuideArtwork, { size: description === void 0 ? 22 : 26 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: views_default.guideText, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: views_default.guideTitle, children: title }),
          description !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: views_default.guideDescription, children: description })
        ] }),
        shortcut !== void 0 && shortcut.keys.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_client3.ShortcutKeys, { keys: shortcut.keys })
      ]
    }
  );
}

// src/sidechat/client/locales.ts
var NS2 = "sidechat";
var zh2 = {
  "command": "\u4FA7\u8FB9\u5BF9\u8BDD",
  "command.description": "\u4ECE\u5F53\u524D\u4F4D\u7F6E\u5206\u652F\uFF0C\u5728\u53F3\u4FA7\u680F\u7EE7\u7EED",
  "guide.description": "\u57FA\u4E8E\u5F53\u524D\u4E0A\u4E0B\u6587\u5F00\u542F\u5BF9\u8BDD",
  "shortcut.noSession": "\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A\u4F1A\u8BDD",
  "title": "\u4FA7\u8FB9\u5BF9\u8BDD",
  "loading": "\u6B63\u5728\u6253\u5F00\u5BF9\u8BDD\u2026",
  "openFailed": "\u65E0\u6CD5\u6253\u5F00\u5BF9\u8BDD",
  "createFailed": "\u65E0\u6CD5\u521B\u5EFA\u4FA7\u8FB9\u5BF9\u8BDD\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5",
  "noTurn": "\u5F53\u524D\u4F1A\u8BDD\u8FD8\u6CA1\u6709\u5F00\u59CB\u7684\u8F6E\u6B21",
  "subagentSource": "\u5B50\u667A\u80FD\u4F53\u4F1A\u8BDD\u4E0D\u80FD\u521B\u5EFA\u4FA7\u8FB9\u5BF9\u8BDD",
  "sideSource": "\u4FA7\u8FB9\u5BF9\u8BDD\u91CC\u4E0D\u80FD\u518D\u521B\u5EFA\u4FA7\u8FB9\u5BF9\u8BDD",
  "action.insertToMain": "\u5F15\u7528\u5230\u4E3B\u5BF9\u8BDD",
  "action.insertedToMain": "\u5DF2\u5F15\u7528\u5230\u4E3B\u5BF9\u8BDD",
  "insertUnavailable": "\u4E3B\u5BF9\u8BDD\u8F93\u5165\u6846\u5F53\u524D\u4E0D\u53EF\u7F16\u8F91",
  "section.title": "\u4FA7\u8FB9\u5BF9\u8BDD",
  "menu.rename": "\u91CD\u547D\u540D",
  "menu.copySessionId": "\u590D\u5236 Session ID",
  "menu.archive": "\u5F52\u6863",
  "rename.title": "\u91CD\u547D\u540D\u4FA7\u8FB9\u5BF9\u8BDD",
  "rename.field": "\u4FA7\u8FB9\u5BF9\u8BDD\u540D\u79F0",
  "sessionIdCopied": "Session ID \u5DF2\u590D\u5236",
  "sessionIdCopyFailed": "\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
  "archived": "\u4FA7\u8FB9\u5BF9\u8BDD\u5DF2\u5F52\u6863\uFF0C\u53EF",
  "stoppedAndArchived": "\u5DF2\u505C\u6B62\u5E76\u5F52\u6863\uFF0C\u53EF",
  "archive.undo": "\u64A4\u9500",
  "archiveFailed": "\u5F52\u6863\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5",
  "unarchiveFailed": "\u6062\u590D\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5",
  "archive.confirm.title": "\u505C\u6B62\u5E76\u5F52\u6863\u6B64\u4FA7\u8FB9\u5BF9\u8BDD\uFF1F",
  "archive.confirm.desc": "\u201C{title}\u201D\u4ECD\u6709\u6B63\u5728\u8FDB\u884C\u7684\u5DE5\u4F5C\u3002\u5F52\u6863\u4F1A\u5148\u505C\u6B62\u8FD9\u4E9B\u5DE5\u4F5C\uFF1B\u4FA7\u8FB9\u5BF9\u8BDD\u5F52\u6863\u540E\u53EA\u80FD\u901A\u8FC7\u5F52\u6863\u901A\u77E5\u4E2D\u7684\u201C\u64A4\u9500\u201D\u6062\u590D\uFF0C\u88AB\u505C\u6B62\u7684\u5DE5\u4F5C\u4E0D\u4F1A\u81EA\u52A8\u7EE7\u7EED\u3002",
  "archive.confirm.activity": "\u5C06\u88AB\u505C\u6B62\u7684\u5DE5\u4F5C",
  "archive.confirm.turn": "\u8FDB\u884C\u4E2D\u7684\u56DE\u5408",
  "archive.confirm.subagents.one": "{n} \u4E2A\u8FD0\u884C\u4E2D\u7684\u5B50\u667A\u80FD\u4F53\uFF1A{names}",
  "archive.confirm.subagents.other": "{n} \u4E2A\u8FD0\u884C\u4E2D\u7684\u5B50\u667A\u80FD\u4F53\uFF1A{names}",
  "archive.confirm.jobs.one": "{n} \u4E2A\u540E\u53F0\u4EFB\u52A1\uFF1A{names}",
  "archive.confirm.jobs.other": "{n} \u4E2A\u540E\u53F0\u4EFB\u52A1\uFF1A{names}",
  "archive.confirm.schedules.one": "{n} \u6761\u5B9A\u65F6\u63D0\u9192\uFF1A{names}",
  "archive.confirm.schedules.other": "{n} \u6761\u5B9A\u65F6\u63D0\u9192\uFF1A{names}",
  "archive.confirm.other.one": "{n} \u9879\u5176\u4ED6\u5DE5\u4F5C\uFF08{kind}\uFF09",
  "archive.confirm.other.other": "{n} \u9879\u5176\u4ED6\u5DE5\u4F5C\uFF08{kind}\uFF09",
  "archive.confirm.listSeparator": "\u3001",
  "archive.confirm.action": "\u505C\u6B62\u5E76\u5F52\u6863",
  "archive.confirm.pending": "\u6B63\u5728\u505C\u6B62\u5E76\u5F52\u6863\u2026"
};
var en2 = {
  "command": "Side conversation",
  "command.description": "Branch from the current point and continue in the right sidebar",
  "guide.description": "Start a conversation from the current context",
  "shortcut.noSession": "Open a session first",
  "title": "Side conversation",
  "loading": "Opening conversation\u2026",
  "openFailed": "Could not open conversation",
  "createFailed": "Could not create the side conversation. Try again later.",
  "noTurn": "This session has no started turn",
  "subagentSource": "A subagent conversation cannot start a side conversation.",
  "sideSource": "A side conversation cannot start another side conversation.",
  "action.insertToMain": "Add to main conversation",
  "action.insertedToMain": "Added to main conversation",
  "insertUnavailable": "The main conversation composer cannot be edited right now",
  "section.title": "Side conversations",
  "menu.rename": "Rename",
  "menu.copySessionId": "Copy session ID",
  "menu.archive": "Archive",
  "rename.title": "Rename side conversation",
  "rename.field": "Side conversation name",
  "sessionIdCopied": "Session ID copied",
  "sessionIdCopyFailed": "Copy failed. Try again.",
  "archived": "Side conversation archived. ",
  "stoppedAndArchived": "Side conversation stopped and archived. ",
  "archive.undo": "Undo",
  "archiveFailed": "Could not archive the side conversation. Try again later.",
  "unarchiveFailed": "Could not restore the side conversation. Try again later.",
  "archive.confirm.title": "Stop and archive this side conversation?",
  "archive.confirm.desc": "\u201C{title}\u201D still has work in progress. Archiving stops it first; only Undo on the archive notice restores a side conversation, and stopped work does not resume on its own.",
  "archive.confirm.activity": "Work that will be stopped",
  "archive.confirm.turn": "The turn in progress",
  "archive.confirm.subagents.one": "{n} running subagent: {names}",
  "archive.confirm.subagents.other": "{n} running subagents: {names}",
  "archive.confirm.jobs.one": "{n} background job: {names}",
  "archive.confirm.jobs.other": "{n} background jobs: {names}",
  "archive.confirm.schedules.one": "{n} scheduled reminder: {names}",
  "archive.confirm.schedules.other": "{n} scheduled reminders: {names}",
  "archive.confirm.other.one": "{n} other item of work ({kind})",
  "archive.confirm.other.other": "{n} other items of work ({kind})",
  "archive.confirm.listSeparator": ", ",
  "archive.confirm.action": "Stop and archive",
  "archive.confirm.pending": "Stopping and archiving\u2026"
};
var ja = {
  "command": "\u30B5\u30A4\u30C9\u4F1A\u8A71",
  "command.description": "\u73FE\u5728\u306E\u4F4D\u7F6E\u304B\u3089\u5206\u5C90\u3057\u3001\u53F3\u30B5\u30A4\u30C9\u30D0\u30FC\u3067\u7D9A\u3051\u308B",
  "guide.description": "\u73FE\u5728\u306E\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u304B\u3089\u4F1A\u8A71\u3092\u958B\u59CB",
  "shortcut.noSession": "\u5148\u306B\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044",
  "title": "\u30B5\u30A4\u30C9\u4F1A\u8A71",
  "loading": "\u4F1A\u8A71\u3092\u958B\u3044\u3066\u3044\u307E\u3059\u2026",
  "openFailed": "\u4F1A\u8A71\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F",
  "createFailed": "\u30B5\u30A4\u30C9\u4F1A\u8A71\u3092\u4F5C\u6210\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u5F8C\u3067\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002",
  "noTurn": "\u3053\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306B\u306F\u307E\u3060\u958B\u59CB\u3057\u305F\u30BF\u30FC\u30F3\u304C\u3042\u308A\u307E\u305B\u3093",
  "subagentSource": "\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u306E\u4F1A\u8A71\u304B\u3089\u306F\u30B5\u30A4\u30C9\u4F1A\u8A71\u3092\u4F5C\u6210\u3067\u304D\u307E\u305B\u3093\u3002",
  "sideSource": "\u30B5\u30A4\u30C9\u4F1A\u8A71\u306E\u4E2D\u3067\u306F\u5225\u306E\u30B5\u30A4\u30C9\u4F1A\u8A71\u3092\u4F5C\u6210\u3067\u304D\u307E\u305B\u3093\u3002",
  "action.insertToMain": "\u30E1\u30A4\u30F3\u4F1A\u8A71\u306B\u5F15\u7528",
  "action.insertedToMain": "\u30E1\u30A4\u30F3\u4F1A\u8A71\u306B\u5F15\u7528\u3057\u307E\u3057\u305F",
  "insertUnavailable": "\u30E1\u30A4\u30F3\u4F1A\u8A71\u306E\u5165\u529B\u6B04\u306F\u73FE\u5728\u7DE8\u96C6\u3067\u304D\u307E\u305B\u3093",
  "section.title": "\u30B5\u30A4\u30C9\u4F1A\u8A71",
  "menu.rename": "\u540D\u524D\u3092\u5909\u66F4",
  "menu.copySessionId": "\u30BB\u30C3\u30B7\u30E7\u30F3ID\u3092\u30B3\u30D4\u30FC",
  "menu.archive": "\u30A2\u30FC\u30AB\u30A4\u30D6",
  "rename.title": "\u30B5\u30A4\u30C9\u4F1A\u8A71\u306E\u540D\u524D\u3092\u5909\u66F4",
  "rename.field": "\u30B5\u30A4\u30C9\u4F1A\u8A71\u306E\u540D\u524D",
  "sessionIdCopied": "\u30BB\u30C3\u30B7\u30E7\u30F3ID\u3092\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F",
  "sessionIdCopyFailed": "\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002",
  "archived": "\u30B5\u30A4\u30C9\u4F1A\u8A71\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3057\u305F\u3002",
  "stoppedAndArchived": "\u30B5\u30A4\u30C9\u4F1A\u8A71\u3092\u505C\u6B62\u3057\u3066\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3057\u305F\u3002",
  "archive.undo": "\u5143\u306B\u623B\u3059",
  "archiveFailed": "\u30B5\u30A4\u30C9\u4F1A\u8A71\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u5F8C\u3067\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002",
  "unarchiveFailed": "\u30B5\u30A4\u30C9\u4F1A\u8A71\u3092\u5FA9\u5143\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u5F8C\u3067\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002",
  "archive.confirm.title": "\u3053\u306E\u30B5\u30A4\u30C9\u4F1A\u8A71\u3092\u505C\u6B62\u3057\u3066\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3059\u304B\uFF1F",
  "archive.confirm.desc": "\u300C{title}\u300D\u306B\u306F\u9032\u884C\u4E2D\u306E\u4F5C\u696D\u304C\u3042\u308A\u307E\u3059\u3002\u30A2\u30FC\u30AB\u30A4\u30D6\u3059\u308B\u3068\u307E\u305A\u505C\u6B62\u3055\u308C\u307E\u3059\u3002\u30B5\u30A4\u30C9\u4F1A\u8A71\u306F\u30A2\u30FC\u30AB\u30A4\u30D6\u901A\u77E5\u306E\u300C\u5143\u306B\u623B\u3059\u300D\u304B\u3089\u306E\u307F\u5FA9\u5143\u3067\u304D\u3001\u505C\u6B62\u3055\u308C\u305F\u4F5C\u696D\u306F\u81EA\u52D5\u7684\u306B\u518D\u958B\u3055\u308C\u307E\u305B\u3093\u3002",
  "archive.confirm.activity": "\u505C\u6B62\u3055\u308C\u308B\u4F5C\u696D",
  "archive.confirm.turn": "\u9032\u884C\u4E2D\u306E\u30BF\u30FC\u30F3",
  "archive.confirm.subagents.one": "\u5B9F\u884C\u4E2D\u306E\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8 {n} \u4EF6: {names}",
  "archive.confirm.subagents.other": "\u5B9F\u884C\u4E2D\u306E\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8 {n} \u4EF6: {names}",
  "archive.confirm.jobs.one": "\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u30B8\u30E7\u30D6 {n} \u4EF6: {names}",
  "archive.confirm.jobs.other": "\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u30B8\u30E7\u30D6 {n} \u4EF6: {names}",
  "archive.confirm.schedules.one": "\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC {n} \u4EF6: {names}",
  "archive.confirm.schedules.other": "\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3055\u308C\u305F\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC {n} \u4EF6: {names}",
  "archive.confirm.other.one": "\u305D\u306E\u4ED6\u306E\u4F5C\u696D {n} \u4EF6\uFF08{kind}\uFF09",
  "archive.confirm.other.other": "\u305D\u306E\u4ED6\u306E\u4F5C\u696D {n} \u4EF6\uFF08{kind}\uFF09",
  "archive.confirm.listSeparator": "\u3001",
  "archive.confirm.action": "\u505C\u6B62\u3057\u3066\u30A2\u30FC\u30AB\u30A4\u30D6",
  "archive.confirm.pending": "\u505C\u6B62\u3057\u3066\u30A2\u30FC\u30AB\u30A4\u30D6\u4E2D\u2026"
};
var es = {
  "command": "Conversaci\xF3n lateral",
  "command.description": "Crear una rama desde el punto actual y continuar en la barra lateral derecha",
  "guide.description": "Iniciar una conversaci\xF3n desde el contexto actual",
  "shortcut.noSession": "Primero abra una sesi\xF3n",
  "title": "Conversaci\xF3n lateral",
  "loading": "Abriendo la conversaci\xF3n\u2026",
  "openFailed": "No se pudo abrir la conversaci\xF3n",
  "createFailed": "No se pudo crear la conversaci\xF3n lateral. Int\xE9ntalo de nuevo m\xE1s tarde.",
  "noTurn": "Esta sesi\xF3n no tiene ning\xFAn turno iniciado",
  "subagentSource": "Una conversaci\xF3n de subagente no puede iniciar una conversaci\xF3n lateral.",
  "sideSource": "Una conversaci\xF3n lateral no puede iniciar otra conversaci\xF3n lateral.",
  "action.insertToMain": "A\xF1adir a la conversaci\xF3n principal",
  "action.insertedToMain": "A\xF1adido a la conversaci\xF3n principal",
  "insertUnavailable": "El cuadro de entrada de la conversaci\xF3n principal no se puede editar ahora",
  "section.title": "Conversaciones laterales",
  "menu.rename": "Cambiar nombre",
  "menu.copySessionId": "Copiar ID de sesi\xF3n",
  "menu.archive": "Archivar",
  "rename.title": "Cambiar nombre de la conversaci\xF3n lateral",
  "rename.field": "Nombre de la conversaci\xF3n lateral",
  "sessionIdCopied": "ID de sesi\xF3n copiado",
  "sessionIdCopyFailed": "Error al copiar. Int\xE9ntalo de nuevo.",
  "archived": "Conversaci\xF3n lateral archivada. ",
  "stoppedAndArchived": "Conversaci\xF3n lateral detenida y archivada. ",
  "archive.undo": "Deshacer",
  "archiveFailed": "No se pudo archivar la conversaci\xF3n lateral. Int\xE9ntalo de nuevo m\xE1s tarde.",
  "unarchiveFailed": "No se pudo restaurar la conversaci\xF3n lateral. Int\xE9ntalo de nuevo m\xE1s tarde.",
  "archive.confirm.title": "\xBFDetener y archivar esta conversaci\xF3n lateral?",
  "archive.confirm.desc": "\u201C{title}\u201D todav\xEDa tiene trabajo en curso. Al archivarla se detiene primero; una conversaci\xF3n lateral solo se puede restaurar con Deshacer en el aviso de archivo, y el trabajo detenido no se reanudar\xE1 por s\xED solo.",
  "archive.confirm.activity": "Trabajo que se detendr\xE1",
  "archive.confirm.turn": "El turno en curso",
  "archive.confirm.subagents.one": "{n} subagente en ejecuci\xF3n: {names}",
  "archive.confirm.subagents.other": "{n} subagentes en ejecuci\xF3n: {names}",
  "archive.confirm.jobs.one": "{n} tarea en segundo plano: {names}",
  "archive.confirm.jobs.other": "{n} tareas en segundo plano: {names}",
  "archive.confirm.schedules.one": "{n} recordatorio programado: {names}",
  "archive.confirm.schedules.other": "{n} recordatorios programados: {names}",
  "archive.confirm.other.one": "{n} otro elemento de trabajo ({kind})",
  "archive.confirm.other.other": "{n} otros elementos de trabajo ({kind})",
  "archive.confirm.listSeparator": ", ",
  "archive.confirm.action": "Detener y archivar",
  "archive.confirm.pending": "Deteniendo y archivando\u2026"
};
var fr = {
  "command": "Conversation lat\xE9rale",
  "command.description": "Cr\xE9er une branche depuis le point actuel et continuer dans la barre lat\xE9rale droite",
  "guide.description": "D\xE9marrer une conversation \xE0 partir du contexte actuel",
  "shortcut.noSession": "Ouvrir d'abord une session",
  "title": "Conversation lat\xE9rale",
  "loading": "Ouverture de la conversation\u2026",
  "openFailed": "Impossible d\u2019ouvrir la conversation",
  "createFailed": "Impossible de cr\xE9er la conversation lat\xE9rale. R\xE9essayez plus tard.",
  "noTurn": "Cette session n'a pas de tour commenc\xE9",
  "subagentSource": "Une conversation de sous-agent ne peut pas d\xE9marrer une conversation lat\xE9rale.",
  "sideSource": "Une conversation lat\xE9rale ne peut pas d\xE9marrer une autre conversation lat\xE9rale.",
  "action.insertToMain": "Ajouter \xE0 la conversation principale",
  "action.insertedToMain": "Ajout\xE9 \xE0 la conversation principale",
  "insertUnavailable": "La zone de saisie de la conversation principale n'est pas modifiable pour le moment",
  "section.title": "Conversations lat\xE9rales",
  "menu.rename": "Renommer",
  "menu.copySessionId": "Copier l'ID de session",
  "menu.archive": "Archiver",
  "rename.title": "Renommer la conversation lat\xE9rale",
  "rename.field": "Nom de la conversation lat\xE9rale",
  "sessionIdCopied": "ID de session copi\xE9",
  "sessionIdCopyFailed": "\xC9chec de la copie. R\xE9essayez.",
  "archived": "Conversation lat\xE9rale archiv\xE9e. ",
  "stoppedAndArchived": "Conversation lat\xE9rale arr\xEAt\xE9e et archiv\xE9e. ",
  "archive.undo": "Annuler",
  "archiveFailed": "Impossible d'archiver la conversation lat\xE9rale. R\xE9essayez plus tard.",
  "unarchiveFailed": "Impossible de restaurer la conversation lat\xE9rale. R\xE9essayez plus tard.",
  "archive.confirm.title": "Arr\xEAter et archiver cette conversation lat\xE9rale ?",
  "archive.confirm.desc": "\xAB {title} \xBB a encore du travail en cours. L'archivage l'arr\xEAte d'abord ; seule l'action Annuler de la notification d'archivage restaure une conversation lat\xE9rale, et le travail arr\xEAt\xE9 ne reprendra pas de lui-m\xEAme.",
  "archive.confirm.activity": "Travail qui sera arr\xEAt\xE9",
  "archive.confirm.turn": "Le tour en cours",
  "archive.confirm.subagents.one": "{n} sous-agent en cours : {names}",
  "archive.confirm.subagents.other": "{n} sous-agents en cours : {names}",
  "archive.confirm.jobs.one": "{n} t\xE2che en arri\xE8re-plan : {names}",
  "archive.confirm.jobs.other": "{n} t\xE2ches en arri\xE8re-plan : {names}",
  "archive.confirm.schedules.one": "{n} rappel programm\xE9 : {names}",
  "archive.confirm.schedules.other": "{n} rappels programm\xE9s : {names}",
  "archive.confirm.other.one": "{n} autre \xE9l\xE9ment de travail ({kind})",
  "archive.confirm.other.other": "{n} autres \xE9l\xE9ments de travail ({kind})",
  "archive.confirm.listSeparator": ", ",
  "archive.confirm.action": "Arr\xEAter et archiver",
  "archive.confirm.pending": "Arr\xEAt et archivage\u2026"
};
var de = {
  "command": "Seitengespr\xE4ch",
  "command.description": "Vom aktuellen Punkt verzweigen und in der rechten Seitenleiste fortsetzen",
  "guide.description": "Gespr\xE4ch aus dem aktuellen Kontext starten",
  "shortcut.noSession": "\xD6ffnen Sie zun\xE4chst eine Sitzung",
  "title": "Seitengespr\xE4ch",
  "loading": "Gespr\xE4ch wird ge\xF6ffnet\u2026",
  "openFailed": "Gespr\xE4ch konnte nicht ge\xF6ffnet werden",
  "createFailed": "Das Seitengespr\xE4ch konnte nicht erstellt werden. Versuche es sp\xE4ter erneut.",
  "noTurn": "Diese Sitzung hat keine begonnene Runde",
  "subagentSource": "Ein Subagent-Gespr\xE4ch kann kein Seitengespr\xE4ch starten.",
  "sideSource": "Ein Seitengespr\xE4ch kann kein weiteres Seitengespr\xE4ch starten.",
  "action.insertToMain": "Zum Hauptgespr\xE4ch hinzuf\xFCgen",
  "action.insertedToMain": "Zum Hauptgespr\xE4ch hinzugef\xFCgt",
  "insertUnavailable": "Das Eingabefeld des Hauptgespr\xE4chs kann derzeit nicht bearbeitet werden",
  "section.title": "Seitengespr\xE4che",
  "menu.rename": "Umbenennen",
  "menu.copySessionId": "Sitzungs-ID kopieren",
  "menu.archive": "Archivieren",
  "rename.title": "Seitengespr\xE4ch umbenennen",
  "rename.field": "Name des Seitengespr\xE4chs",
  "sessionIdCopied": "Sitzungs-ID kopiert",
  "sessionIdCopyFailed": "Kopieren fehlgeschlagen. Versuche es erneut.",
  "archived": "Seitengespr\xE4ch archiviert. ",
  "stoppedAndArchived": "Seitengespr\xE4ch gestoppt und archiviert. ",
  "archive.undo": "R\xFCckg\xE4ngig",
  "archiveFailed": "Das Seitengespr\xE4ch konnte nicht archiviert werden. Versuche es sp\xE4ter erneut.",
  "unarchiveFailed": "Das Seitengespr\xE4ch konnte nicht wiederhergestellt werden. Versuche es sp\xE4ter erneut.",
  "archive.confirm.title": "Dieses Seitengespr\xE4ch stoppen und archivieren?",
  "archive.confirm.desc": "\u201E{title}\u201C hat noch laufende Arbeit. Beim Archivieren wird sie zuerst gestoppt; ein Seitengespr\xE4ch l\xE4sst sich nur \xFCber R\xFCckg\xE4ngig in der Archivierungsbenachrichtigung wiederherstellen, und die gestoppte Arbeit wird nicht von selbst fortgesetzt.",
  "archive.confirm.activity": "Arbeit, die gestoppt wird",
  "archive.confirm.turn": "Die laufende Runde",
  "archive.confirm.subagents.one": "{n} laufender Subagent: {names}",
  "archive.confirm.subagents.other": "{n} laufende Subagenten: {names}",
  "archive.confirm.jobs.one": "{n} Hintergrundjob: {names}",
  "archive.confirm.jobs.other": "{n} Hintergrundjobs: {names}",
  "archive.confirm.schedules.one": "{n} geplante Erinnerung: {names}",
  "archive.confirm.schedules.other": "{n} geplante Erinnerungen: {names}",
  "archive.confirm.other.one": "{n} sonstiger Arbeitsvorgang ({kind})",
  "archive.confirm.other.other": "{n} sonstige Arbeitsvorg\xE4nge ({kind})",
  "archive.confirm.listSeparator": ", ",
  "archive.confirm.action": "Stoppen und archivieren",
  "archive.confirm.pending": "Wird gestoppt und archiviert\u2026"
};
var ru = {
  "command": "\u0411\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433",
  "command.description": "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u043E\u0442\u0432\u0435\u0442\u0432\u043B\u0435\u043D\u0438\u0435 \u043E\u0442 \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u0442\u043E\u0447\u043A\u0438 \u0438 \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C \u043D\u0430 \u043F\u0440\u0430\u0432\u043E\u0439 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438",
  "guide.description": "\u041D\u043E\u0432\u044B\u0439 \u0434\u0438\u0430\u043B\u043E\u0433 \u043D\u0430 \u043E\u0441\u043D\u043E\u0432\u0435 \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442\u0430",
  "shortcut.noSession": "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0441\u0435\u0441\u0441\u0438\u044E",
  "title": "\u0411\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433",
  "loading": "\u041E\u0442\u043A\u0440\u044B\u0442\u0438\u0435 \u0434\u0438\u0430\u043B\u043E\u0433\u0430\u2026",
  "openFailed": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0434\u0438\u0430\u043B\u043E\u0433",
  "createFailed": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443 \u043F\u043E\u0437\u0436\u0435.",
  "noTurn": "\u0412 \u044D\u0442\u043E\u0439 \u0441\u0435\u0441\u0441\u0438\u0438 \u043D\u0435\u0442 \u043D\u0430\u0447\u0430\u0442\u044B\u0445 \u0445\u043E\u0434\u043E\u0432",
  "subagentSource": "\u0418\u0437 \u0434\u0438\u0430\u043B\u043E\u0433\u0430 \u0441\u0443\u0431\u0430\u0433\u0435\u043D\u0442\u0430 \u043D\u0435\u043B\u044C\u0437\u044F \u043D\u0430\u0447\u0430\u0442\u044C \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433.",
  "sideSource": "\u0418\u0437 \u0431\u043E\u043A\u043E\u0432\u043E\u0433\u043E \u0434\u0438\u0430\u043B\u043E\u0433\u0430 \u043D\u0435\u043B\u044C\u0437\u044F \u043D\u0430\u0447\u0430\u0442\u044C \u0435\u0449\u0451 \u043E\u0434\u0438\u043D \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433.",
  "action.insertToMain": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0432 \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433",
  "action.insertedToMain": "\u0414\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u043E \u0432 \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433",
  "insertUnavailable": "\u041F\u043E\u043B\u0435 \u0432\u0432\u043E\u0434\u0430 \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0433\u043E \u0434\u0438\u0430\u043B\u043E\u0433\u0430 \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u0434\u043B\u044F \u0440\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F",
  "section.title": "\u0411\u043E\u043A\u043E\u0432\u044B\u0435 \u0434\u0438\u0430\u043B\u043E\u0433\u0438",
  "menu.rename": "\u041F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u0442\u044C",
  "menu.copySessionId": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C ID \u0441\u0435\u0441\u0441\u0438\u0438",
  "menu.archive": "\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
  "rename.title": "\u041F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u0442\u044C \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433",
  "rename.field": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0431\u043E\u043A\u043E\u0432\u043E\u0433\u043E \u0434\u0438\u0430\u043B\u043E\u0433\u0430",
  "sessionIdCopied": "ID \u0441\u0435\u0441\u0441\u0438\u0438 \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D",
  "sessionIdCopyFailed": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443.",
  "archived": "\u0411\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D. ",
  "stoppedAndArchived": "\u0411\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D \u0438 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D. ",
  "archive.undo": "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C",
  "archiveFailed": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443 \u043F\u043E\u0437\u0436\u0435.",
  "unarchiveFailed": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443 \u043F\u043E\u0437\u0436\u0435.",
  "archive.confirm.title": "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0438 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u044D\u0442\u043E\u0442 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433?",
  "archive.confirm.desc": "\u0412 \u0434\u0438\u0430\u043B\u043E\u0433\u0435 \xAB{title}\xBB \u0435\u0449\u0451 \u0432\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F \u0440\u0430\u0431\u043E\u0442\u0430. \u041F\u0440\u0438 \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0438 \u043E\u043D\u0430 \u0441\u043D\u0430\u0447\u0430\u043B\u0430 \u0431\u0443\u0434\u0435\u0442 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430; \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u0434\u0438\u0430\u043B\u043E\u0433 \u043C\u043E\u0436\u043D\u043E \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E \u043A\u043D\u043E\u043F\u043A\u0435 \xAB\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C\xBB \u0432 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0438 \u043E\u0431 \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0438, \u0430 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u0430\u044F \u0440\u0430\u0431\u043E\u0442\u0430 \u0441\u0430\u043C\u0430 \u043D\u0435 \u0432\u043E\u0437\u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0441\u044F.",
  "archive.confirm.activity": "\u0420\u0430\u0431\u043E\u0442\u0430, \u043A\u043E\u0442\u043E\u0440\u0430\u044F \u0431\u0443\u0434\u0435\u0442 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430",
  "archive.confirm.turn": "\u0422\u0435\u043A\u0443\u0449\u0438\u0439 \u0445\u043E\u0434",
  "archive.confirm.subagents.one": "{n} \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0449\u0438\u0439 \u0441\u0443\u0431\u0430\u0433\u0435\u043D\u0442: {names}",
  "archive.confirm.subagents.other": "\u0420\u0430\u0431\u043E\u0442\u0430\u044E\u0449\u0438\u0435 \u0441\u0443\u0431\u0430\u0433\u0435\u043D\u0442\u044B ({n}): {names}",
  "archive.confirm.jobs.one": "{n} \u0444\u043E\u043D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430: {names}",
  "archive.confirm.jobs.other": "\u0424\u043E\u043D\u043E\u0432\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 ({n}): {names}",
  "archive.confirm.schedules.one": "{n} \u0437\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u043E\u0435 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435: {names}",
  "archive.confirm.schedules.other": "\u0417\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F ({n}): {names}",
  "archive.confirm.other.one": "{n} \u0434\u0440\u0443\u0433\u043E\u0439 \u044D\u043B\u0435\u043C\u0435\u043D\u0442 \u0440\u0430\u0431\u043E\u0442\u044B ({kind})",
  "archive.confirm.other.other": "\u0414\u0440\u0443\u0433\u0438\u0445 \u044D\u043B\u0435\u043C\u0435\u043D\u0442\u043E\u0432 \u0440\u0430\u0431\u043E\u0442\u044B ({kind}): {n}",
  "archive.confirm.listSeparator": ", ",
  "archive.confirm.action": "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0438 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
  "archive.confirm.pending": "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0430 \u0438 \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435\u2026"
};
var pt = {
  "command": "Conversa lateral",
  "command.description": "Criar uma ramifica\xE7\xE3o a partir do ponto atual e continuar na barra lateral direita",
  "guide.description": "Iniciar uma conversa a partir do contexto atual",
  "shortcut.noSession": "Abra uma sess\xE3o primeiro",
  "title": "Conversa lateral",
  "loading": "Abrindo a conversa\u2026",
  "openFailed": "N\xE3o foi poss\xEDvel abrir a conversa",
  "createFailed": "N\xE3o foi poss\xEDvel criar a conversa lateral. Tente novamente mais tarde.",
  "noTurn": "Esta sess\xE3o n\xE3o tem turno iniciado",
  "subagentSource": "Uma conversa de subagente n\xE3o pode iniciar uma conversa lateral.",
  "sideSource": "Uma conversa lateral n\xE3o pode iniciar outra conversa lateral.",
  "action.insertToMain": "Adicionar \xE0 conversa principal",
  "action.insertedToMain": "Adicionado \xE0 conversa principal",
  "insertUnavailable": "O campo de entrada da conversa principal n\xE3o pode ser editado agora",
  "section.title": "Conversas laterais",
  "menu.rename": "Renomear",
  "menu.copySessionId": "Copiar ID da sess\xE3o",
  "menu.archive": "Arquivar",
  "rename.title": "Renomear conversa lateral",
  "rename.field": "Nome da conversa lateral",
  "sessionIdCopied": "ID da sess\xE3o copiado",
  "sessionIdCopyFailed": "Falha ao copiar. Tente novamente.",
  "archived": "Conversa lateral arquivada. ",
  "stoppedAndArchived": "Conversa lateral interrompida e arquivada. ",
  "archive.undo": "Desfazer",
  "archiveFailed": "N\xE3o foi poss\xEDvel arquivar a conversa lateral. Tente novamente mais tarde.",
  "unarchiveFailed": "N\xE3o foi poss\xEDvel restaurar a conversa lateral. Tente novamente mais tarde.",
  "archive.confirm.title": "Parar e arquivar esta conversa lateral?",
  "archive.confirm.desc": "\u201C{title}\u201D ainda tem trabalho em andamento. O arquivamento interrompe primeiro; apenas Desfazer na notifica\xE7\xE3o de arquivamento restaura uma conversa lateral, e o trabalho interrompido n\xE3o ser\xE1 retomado por conta pr\xF3pria.",
  "archive.confirm.activity": "Trabalho que ser\xE1 interrompido",
  "archive.confirm.turn": "O turno em andamento",
  "archive.confirm.subagents.one": "{n} subagente em execu\xE7\xE3o: {names}",
  "archive.confirm.subagents.other": "{n} subagentes em execu\xE7\xE3o: {names}",
  "archive.confirm.jobs.one": "{n} tarefa em segundo plano: {names}",
  "archive.confirm.jobs.other": "{n} tarefas em segundo plano: {names}",
  "archive.confirm.schedules.one": "{n} lembrete programado: {names}",
  "archive.confirm.schedules.other": "{n} lembretes programados: {names}",
  "archive.confirm.other.one": "{n} outro item de trabalho ({kind})",
  "archive.confirm.other.other": "{n} outros itens de trabalho ({kind})",
  "archive.confirm.listSeparator": ", ",
  "archive.confirm.action": "Parar e arquivar",
  "archive.confirm.pending": "Parando e arquivando\u2026"
};

// src/sidechat/client/section.tsx
var import_client4 = require("@deepseek-ai/dsh-client-ui-primitives/client");
var import_jsx_runtime4 = require("react/jsx-runtime");
var NO_SIDES = [];
var WAITING_KINDS = /* @__PURE__ */ new Set(["approval", "plan-review", "question"]);
function sidechatDotState(status, running) {
  if (status?.pendingInteraction !== void 0 && WAITING_KINDS.has(status.pendingInteraction.kind)) return "warning";
  return status?.running ?? running ? "ongoing" : "idle";
}
function SidechatActivityIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_client4.IconQueueOutlineRegular, { size: 16 });
}
function sidechatActivities(projections, summaries, statuses, sessionId, openHandler, archivedSessionIds, draftTabs) {
  const archived = archivedSessionIds === void 0 ? void 0 : new Set(archivedSessionIds);
  const ids = new Set(projections[sessionId]?.values.sideConversations ?? NO_SIDES);
  for (const id of draftTabs ?? []) {
    const child = summaries[id];
    if (child?.origin === "side" && child.parentId === sessionId) ids.add(id);
  }
  const rows = [];
  for (const childId of ids) {
    if (archived?.has(childId)) continue;
    const summary = summaries[childId];
    if (summary === void 0) continue;
    const dot = sidechatDotState(statuses.get(childId), summary.running);
    let status = "done";
    if (dot === "warning") status = "attention";
    else if (dot === "ongoing") status = "running";
    rows.push({
      id: childId,
      status,
      text: summary.displayTitle,
      time: summary.updatedAt,
      action: { kind: "goto", onClick: openHandler(childId) },
      contextMenu: { kind: "sidechat", value: { sessionId: childId, title: summary.title ?? "", displayTitle: summary.displayTitle } },
      details: {
        title: summary.displayTitle
      }
    });
  }
  return rows;
}

// src/sidechat/client/views.tsx
var import_react6 = require("react");
var import_client6 = require("@deepseek-ai/dsh-client-ui-primitives/client");

// src/sidechat/client/dialogs.tsx
var import_react5 = require("react");
var import_client5 = require("@deepseek-ai/dsh-client-ui-primitives/client");
var import_jsx_runtime5 = require("react/jsx-runtime");
function useDialogSubmit(onClose) {
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const [error, setError] = (0, import_react5.useState)(null);
  const close = (0, import_react5.useCallback)(() => {
    if (!busy) onClose();
  }, [busy, onClose]);
  const run = (0, import_react5.useCallback)((work) => {
    setBusy(true);
    setError(null);
    work().then(
      () => {
        setBusy(false);
        onClose();
      },
      (reason) => {
        setBusy(false);
        setError(reason instanceof Error ? reason.message : String(reason));
      }
    );
  }, [onClose]);
  const clearError = (0, import_react5.useCallback)(() => {
    setError(null);
  }, []);
  return { busy, error, clearError, close, run };
}
function SidechatRenameModal({ target, onRename, onClose, t }) {
  const [draft, setDraft] = (0, import_react5.useState)(target.title);
  const [composing, setComposing] = (0, import_react5.useState)(false);
  const { busy, error, clearError, close, run } = useDialogSubmit(onClose);
  const trimmed = draft.trim();
  const disabled = busy || trimmed === "";
  const submit = (0, import_react5.useCallback)(() => {
    if (!disabled) run(() => onRename(target.sessionId, trimmed));
  }, [disabled, onRename, run, target.sessionId, trimmed]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
    import_client5.Modal,
    {
      open: true,
      onClose: close,
      closeLabel: t("close"),
      title: t("rename.title"),
      footer: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_client5.Button, { variant: "outline", disabled: busy, onClick: close, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_client5.Button, { variant: "primary", disabled, onClick: submit, children: t("menu.rename") })
      ] }),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            className: views_default.dialogInput,
            value: draft,
            "aria-label": t("rename.field"),
            "data-modal-autofocus": true,
            disabled: busy,
            onFocus: (event) => {
              event.target.select();
            },
            onChange: (event) => {
              setDraft(event.target.value);
              clearError();
            },
            onCompositionStart: () => {
              setComposing(true);
            },
            onCompositionEnd: () => {
              setComposing(false);
            },
            onKeyDown: (event) => {
              if (event.key === "Enter" && !composing && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit();
              }
            }
          }
        ),
        error !== null && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: views_default.dialogError, role: "alert", children: error })
      ]
    }
  );
}
function SidechatArchiveModal({ target, onConfirm, onClose, t }) {
  const { busy, error, close, run } = useDialogSubmit(onClose);
  const confirm = (0, import_react5.useCallback)(() => {
    run(() => onConfirm(target.sessionId));
  }, [onConfirm, run, target.sessionId]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
    import_client5.Modal,
    {
      open: true,
      title: t("archive.confirm.title"),
      description: t("archive.confirm.desc", { title: target.displayTitle }),
      closeLabel: t("close"),
      onClose: close,
      footer: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_client5.Button, { variant: "outline", disabled: busy, onClick: close, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_client5.Button, { variant: "outline", className: views_default.dangerAction, disabled: busy, onClick: confirm, children: t("archive.confirm.action") })
      ] }),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: views_default.activityList, "aria-label": t("archive.confirm.activity"), children: target.activity.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: formatActivity(entry, t) }, `${entry.kind}-${String(index)}`)) }),
        busy && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: views_default.dialogStatus, role: "status", children: t("archive.confirm.pending") }),
        error !== null && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: views_default.dialogError, role: "alert", children: error })
      ]
    }
  );
}
function formatActivity(entry, t) {
  const items = entry.items ?? [];
  const n = items.length;
  const names = items.map((item) => item.label ?? item.id).join(t("archive.confirm.listSeparator"));
  const plural = n === 1 ? "one" : "other";
  const kind = entry.kind;
  switch (kind) {
    case "turn":
      return t("archive.confirm.turn");
    case "subagent":
      return t(`archive.confirm.subagents.${plural}`, { n, names });
    case "job":
      return t(`archive.confirm.jobs.${plural}`, { n, names });
    case "schedule":
      return t(`archive.confirm.schedules.${plural}`, { n, names });
    default:
      return t(`archive.confirm.other.${plural}`, { kind, n });
  }
}

// src/sidechat/client/views.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
function SidechatChatView({ renderSlot }) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_jsx_runtime6.Fragment, { children: renderSlot("conversation.session", { view: "chat" }) });
}
function SidechatTab({ useResource, useTabInfo, SessionProvider, renderSlot, t }) {
  const { tab } = useTabInfo();
  const resource = useResource(tab.contentId);
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: views_default.root, "data-sidechat": "", "data-sidebar-chat": "", children: resource.value === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: views_default.notice, role: resource.status === "failed" ? "alert" : "status", children: t(resource.status === "failed" ? "openFailed" : "loading") }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(SessionProvider, { session: resource.value, children: renderSlot("sidechat.conversation", {}) }) });
}
var ignoreWorkspacePick = () => Promise.resolve();
function finalizedReplyText(snapshot2, messageId) {
  let dividerSeq = -1;
  let closing = null;
  for (const node of snapshot2.nodes.values()) {
    if (node.kind === "inherited-history") {
      dividerSeq = node.anchorSeq;
      continue;
    }
    if (node.kind !== "turn-tail") continue;
    const candidate = node.data.closing;
    if (candidate?.finalNode.messageId === messageId) closing = candidate;
  }
  if (closing === null || closing.finalNode.seq <= dividerSeq) return "";
  return closing.blocks.flatMap((block) => block.kind === "text" ? [block.text] : []).join("").trim();
}
function SidechatConversation({ renderFactorySlot }) {
  return renderFactorySlot("conversation.content", { variant: "embedded", phase: "active", hero: false, onWorkspaceSelected: ignoreWorkspacePick }, {
    slots: { views: SidechatChatView }
  });
}
function SidechatInsertAction({
  sessionId,
  messageId,
  useSessions,
  useWorkspaces,
  useChat,
  insertIntoMain,
  t
}) {
  const parentId = useSessions((list) => {
    const side = list.byId[sessionId];
    const id = side?.origin === "side" ? side.parentId : void 0;
    return id !== void 0 && list.byId[id] !== void 0 ? id : void 0;
  });
  const eligible = useWorkspaces((workspaces) => parentId !== void 0 && !workspaces.archivedSessionIds.includes(parentId));
  const text = useChat((snapshot2) => eligible ? finalizedReplyText(snapshot2, messageId) : "");
  const [inserted, setInserted] = (0, import_react6.useState)(false);
  const timer = (0, import_react6.useRef)(void 0);
  (0, import_react6.useEffect)(() => () => {
    clearTimeout(timer.current);
  }, []);
  const onInsert = (0, import_react6.useCallback)(() => {
    if (!insertIntoMain(sessionId, text)) return;
    setInserted(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = void 0;
      setInserted(false);
    }, 1500);
  }, [insertIntoMain, sessionId, text]);
  if (!eligible || text === "") return null;
  const label = inserted ? t("action.insertedToMain") : t("action.insertToMain");
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_client6.Tooltip, { label, side: "bottom", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: views_default.assistantAction, "aria-label": label, onClick: onInsert, children: inserted ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_client6.IconCheckOutlineRegular, {}) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_client6.IconQuoteOutlineRegular, {}) }) });
}
function SidechatSelectionAction({
  sessionId,
  readText,
  clearSelection,
  dismiss,
  useSessions,
  forkWithQuote,
  t
}) {
  const eligible = useSessions((list) => {
    const origin = list.byId[sessionId]?.origin;
    return origin !== "side" && origin !== "subagent";
  });
  if (!eligible) return null;
  const label = t("title");
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    "button",
    {
      type: "button",
      className: views_default.selectionAction,
      "aria-label": label,
      onPointerDown: (event) => {
        event.preventDefault();
      },
      onClick: () => {
        const text = readText();
        if (text === null) {
          dismiss();
          return;
        }
        if (!forkWithQuote(sessionId, text)) return;
        clearSelection();
        dismiss();
      },
      children: label
    }
  );
}
function SidechatTitle({
  useTabInfo,
  useSessions,
  useSessionStatus,
  t
}) {
  const { tab } = useTabInfo();
  const id = parseSidechatAddress(tab.contentId);
  const title = useSessions((value) => id === void 0 ? void 0 : value.byId[id]?.displayTitle) ?? t("title");
  const running = useSessions((value) => id !== void 0 && value.byId[id]?.running === true);
  const state = useSessionStatus((statuses) => id === void 0 ? "idle" : sidechatDotState(statuses.get(id), running));
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: views_default.titleIcon, "aria-hidden": "true", children: state === "idle" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_client6.IconQueueOutlineRegular, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_client6.StateDot, { state }) }),
    title
  ] });
}
function SidechatToast({
  useNotice,
  useRenameTarget,
  useArchiveConfirm,
  dismiss,
  undoArchive,
  rename,
  closeRename,
  stopAndArchive,
  closeArchiveConfirm,
  t
}) {
  const notice = useNotice((value) => value);
  const renameTarget = useRenameTarget((value) => value);
  const archiveConfirm = useArchiveConfirm((value) => value);
  if (notice === null && renameTarget === null && archiveConfirm === null) return null;
  const undoId = notice?.undoSessionId;
  const reopenIn = notice?.reopenIn;
  const actions = undoId === void 0 ? void 0 : [{ label: t("archive.undo"), onClick: () => {
    dismiss();
    undoArchive(undoId, reopenIn);
  } }];
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
    notice !== null && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      import_client6.Toast,
      {
        text: t(notice.key),
        ...notice.tone === void 0 ? {} : { tone: notice.tone },
        ...notice.holdMs === void 0 ? {} : { holdMs: notice.holdMs },
        ...actions === void 0 ? {} : { actions },
        onDone: dismiss
      },
      notice.serial
    ),
    renameTarget !== null && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      SidechatRenameModal,
      {
        target: renameTarget,
        onRename: rename,
        onClose: closeRename,
        t
      },
      renameTarget.sessionId
    ),
    archiveConfirm !== null && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      SidechatArchiveModal,
      {
        target: archiveConfirm,
        onConfirm: stopAndArchive,
        onClose: closeArchiveConfirm,
        t
      },
      archiveConfirm.sessionId
    )
  ] });
}

// src/sidechat/client/mount.ts
var inject2 = [
  "remote",
  "slots",
  "locale",
  "sessions",
  "workspaces",
  "uiWorkspace",
  "remoteAccess",
  "resources",
  "shortcuts",
  "sidebarRight",
  "sidebarRightTabs",
  "commandUi",
  "uiConversation",
  "conversation",
  "contextMenus"
];
async function mountSidechat(ctx, contribution) {
  const disposeRemote = await ctx.remote.$mount(contribution);
  const ui = ctx.inject(["remote:sidechat", "remote:session", ...inject2.slice(1)], registerUi);
  try {
    await ui.await();
  } catch (error) {
    await ui.dispose();
    await disposeRemote();
    throw error;
  }
  return async () => {
    await ui.dispose();
    await disposeRemote();
  };
}
function registerUi(ctx) {
  const id = "@davidli/dsh-lhg-btw";
  ctx.effect(() => ctx.locale.register(NS2, { zh: zh2, en: en2, ja, es, fr, de, ru, pt }), "sidechat: dictionaries");
  const t = ctx.locale.bind(NS2);
  const control = new SidechatControl(ctx, t);
  ctx.effect(() => () => {
    control.dispose();
  }, "sidechat: in-flight operations");
  for (const name of ["side", "btw"]) {
    ctx.effect(() => ctx.commandUi.register({
      name,
      label: () => t("command"),
      description: () => t("command.description"),
      icon: import_client7.IconQueueOutlineRegular,
      available: () => true,
      ui: { kind: "action", run: (session) => {
        control.fork(session.sessionId);
      } }
    }), `sidechat: /${name} command`);
  }
  ctx.effect(() => ctx.slots.inject("shell.overlay", () => ctx.slots.register({
    name: "shell.overlay",
    id: "sidechat.notice",
    locale: NS2,
    inject: () => ({
      hooks: {
        notice: control.notice,
        renameTarget: control.renameTarget,
        archiveConfirm: control.archiveConfirm
      },
      dismiss: () => {
        control.dismiss();
      },
      undoArchive: (sessionId, reopenIn) => {
        control.undoArchive(sessionId, reopenIn);
      },
      rename: (sessionId, title) => control.rename(sessionId, title),
      closeRename: () => {
        control.closeRename();
      },
      stopAndArchive: (sessionId) => control.stopAndArchive(sessionId),
      closeArchiveConfirm: () => {
        control.closeArchiveConfirm();
      }
    })
  }, SidechatToast)), "sidechat: notices and dialogs");
  registerSidechatMenu(ctx, control, t);
  ctx.effect(() => ctx.resources.register(sidechatResourceProvider(ctx.sessions, ctx.uiConversation, {
    isArchived: (childId) => {
      const { archivedSessionIds, deletingSessionIds } = ctx.workspaces.list.getSnapshot();
      return archivedSessionIds.includes(childId) || deletingSessionIds.includes(childId);
    },
    onArchived: (childId) => {
      control.closeArchivedTab(childId);
    }
  })), "sidechat: child resources");
  const defaultShortcut = { code: "KeyS", modifiers: ["primary", "alt"] };
  ctx.effect(() => ctx.shortcuts.register({
    id: SIDECHAT_SHORTCUT_ID,
    label: () => t("title"),
    aliases: ["side conversation", "sidechat", "side"],
    regions: ["page", "editable", "terminal"],
    modals: [],
    // `dsh-client-shortcuts` restricts `web:linux` defaults to its three-combination browser set, so Linux Web leaves it unbound.
    defaults: {
      "desktop:macos": defaultShortcut,
      "desktop:windows": defaultShortcut,
      "desktop:linux": defaultShortcut,
      "web:macos": defaultShortcut,
      "web:windows": defaultShortcut
    },
    resolve: ({ target: element }) => {
      const target = ctx.sidebarRight.commandTarget(element);
      if (target === void 0) return { status: "blocked", reason: t("shortcut.noSession") };
      return { status: "handled", run: () => {
        control.forkFromTarget(target);
      } };
    }
  }), "sidechat: shortcut");
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id,
    kind: SIDECHAT_TAB_KIND,
    patterns: [`${SIDECHAT_ADDRESS}**`],
    canOpen: (address) => parseSidechatAddress(address) !== void 0,
    title: () => t("title"),
    guide: [{
      id: "new",
      commandId: SIDECHAT_SHORTCUT_ID,
      order: 40,
      title: () => t("title"),
      description: () => t("guide.description"),
      icon: SidechatGuideArtwork
    }]
  }), "sidechat: tab type");
  ctx.effect(() => ctx.sidebarRight.registerCloseHandler(SIDECHAT_TAB_KIND, (sessionId, tab) => {
    control.closeTab(sessionId, tab);
  }), "sidechat: auto-archive unused on tab close");
  ctx.effect(() => ctx.slots.inject("sidebar.right.tab.guide.entry", () => ctx.slots.register({
    name: "sidebar.right.tab.guide.entry",
    key: id,
    inject: () => ({
      hooks: { shortcuts: ctx.shortcuts.catalog },
      openFromGuide: (sessionId, placement) => {
        control.fork(sessionId, placement);
      }
    })
  }, SidechatGuideEntry)), "sidechat: Start page entry");
  ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
    name: "sidebar.right.pane.tab",
    key: id,
    locale: NS2,
    children: { "sidechat.conversation": { kind: "single", scope: "session" } }
  }, SidechatTab)), "sidechat: tab body");
  ctx.effect(() => ctx.slots.inject("sidechat.conversation", () => ctx.slots.register({
    name: "sidechat.conversation"
  }, SidechatConversation)), "sidechat: embedded Conversation");
  ctx.effect(() => ctx.slots.inject("conversation.chat.assistant-actions", () => ctx.slots.register({
    name: "conversation.chat.assistant-actions",
    id: "sidechat.insert",
    order: 30,
    locale: NS2,
    inject: () => ({
      insertIntoMain: (sideSessionId, text) => control.insertIntoMain(sideSessionId, text)
    })
  }, SidechatInsertAction)), "sidechat: assistant reply insertion");
  ctx.effect(() => ctx.slots.inject("conversation.chat.selection-actions", () => ctx.slots.register({
    name: "conversation.chat.selection-actions",
    id: "sidechat.selection",
    order: 100,
    locale: NS2,
    inject: () => ({
      forkWithQuote: (sessionId, quoteText) => control.fork(sessionId, void 0, quoteText)
    })
  }, SidechatSelectionAction)), "sidechat: text selection action");
  ctx.effect(() => control.watchArchivedTabs(), "sidechat: close archived tabs");
  ctx.effect(() => ctx.slots.inject("conversation.session.panel.activity.icon", () => ctx.slots.register({
    name: "conversation.session.panel.activity.icon",
    key: "sidechat"
  }, SidechatActivityIcon)), "sidechat: activity icon");
  ctx.inject(["uiSession", "uiSession:sessionStatus", "sessionPanelActivities"], (scope) => {
    scope.effect(() => scope.sessionPanelActivities.register({
      id: "sidechat",
      // After subagents (200), before shared tasks (250).
      order: 220,
      title: () => t("section.title"),
      observe: (sessionId) => {
        let cachedList;
        let cachedStatus;
        let cachedWorkspaces;
        let cachedDrafts;
        let cached = [];
        const openHandlers = /* @__PURE__ */ new Map();
        const openHandler = (childId) => {
          const key = String(childId);
          let handler = openHandlers.get(key);
          if (handler === void 0) {
            handler = () => {
              ctx.sidebarRight.openResource(sidechatAddress(childId), { kind: SIDECHAT_TAB_KIND });
            };
            openHandlers.set(key, handler);
          }
          return handler;
        };
        return {
          getSnapshot: () => {
            const list = ctx.sessions.list.getSnapshot();
            const status = scope.uiSession.sessionStatus.getSnapshot();
            const workspaces = ctx.workspaces.list.getSnapshot();
            const drafts = control.draftTabs.getSnapshot();
            if (list !== cachedList || status !== cachedStatus || workspaces !== cachedWorkspaces || drafts !== cachedDrafts) {
              cachedDrafts = drafts;
              cachedList = list;
              cachedStatus = status;
              cachedWorkspaces = workspaces;
              cached = sidechatActivities(
                list.projectionsBySession,
                list.byId,
                status,
                sessionId,
                openHandler,
                [...workspaces.archivedSessionIds, ...workspaces.deletingSessionIds],
                drafts
              );
            }
            return cached;
          },
          subscribe: (listener) => {
            const offs = [
              ctx.sessions.list.subscribe(listener),
              scope.uiSession.sessionStatus.subscribe(listener),
              ctx.workspaces.list.subscribe(listener),
              control.draftTabs.subscribe(listener)
            ];
            return () => {
              for (const off of offs) off();
            };
          }
        };
      }
    }), "sidechat: Session panel activity");
  });
  for (const row of Object.values(ctx.sessions.list.getSnapshot().byId)) {
    if (!Object.values(row.retainedBy).some((count) => count > 0)) continue;
    void ctx.sessions.refreshProjections(row.id).catch((error) => {
      ctx.logger.warn(`sidechat: reading the projections of "${row.id}" failed: ${String(error)}`);
    });
  }
  ctx.inject(["uiSession", "uiSession:sessionStatus"], (statusScope) => {
    statusScope.effect(() => statusScope.slots.inject("sidebar.right.pane.tab.title", () => statusScope.slots.register({
      name: "sidebar.right.pane.tab.title",
      key: id,
      locale: NS2
    }, SidechatTitle)), "sidechat: tab title");
  });
}
function registerSidechatMenu(ctx, control, t) {
  ctx.effect(() => ctx.contextMenus.register({
    id: "sidechat.rename",
    target: "sidechat",
    order: 100,
    observe: ({ sessionId }) => [ctx.locale, ctx.remoteAccess.source("session", sessionId, "session/rename")],
    resolve: (target) => ctx.remoteAccess.source("session", target.sessionId, "session/rename").getSnapshot() ? [{ id: "rename", label: t("menu.rename"), icon: { key: "workspace.rename" }, run: () => {
      control.requestRename(target);
    } }] : []
  }), "sidechat: rename menu");
  ctx.effect(() => ctx.contextMenus.register({
    id: "sidechat.id",
    target: "sidechat",
    order: 200,
    observe: () => [ctx.locale],
    resolve: ({ sessionId }) => [{
      id: "copy",
      label: t("menu.copySessionId"),
      icon: { key: "workspace.copy" },
      separatorBefore: true,
      run: () => control.copySessionId(sessionId)
    }]
  }), "sidechat: copy ID menu");
  ctx.effect(() => ctx.contextMenus.register({
    id: "sidechat.archive",
    target: "sidechat",
    order: 300,
    observe: ({ sessionId }) => [
      ctx.workspaces.list,
      ctx.locale,
      ctx.remoteAccess.source("session", sessionId, "workspace/archiveSession")
    ],
    resolve: (target) => !ctx.workspaces.list.getSnapshot().archivedSessionIds.includes(target.sessionId) && ctx.remoteAccess.source("session", target.sessionId, "workspace/archiveSession").getSnapshot() ? [{
      id: "archive",
      label: t("menu.archive"),
      icon: { key: "workspace.archive" },
      separatorBefore: true,
      run: () => {
        control.archive(target);
      }
    }] : []
  }), "sidechat: archive menu");
}

// src/sidechat/client/index.ts
async function apply4(ctx) {
  ctx.effect(() => {
    const style = document.createElement("style");
    style.dataset.plugin = "@davidli/dsh-lhg-btw";
    style.dataset.pluginCss = "@davidli/dsh-lhg-btw/sidechat.css";
    style.textContent = SIDECHAT_CSS;
    document.head.append(style);
    return () => style.remove();
  });
  return await mountSidechat(ctx, typert_remote_client_default);
}

// src/client/index.tsx
var inject3 = ["locale", ...inject];
async function apply5(ctx, config = {}) {
  applyRecap(ctx);
  ctx.effect(() => ctx.locale.register(NS, { zh, en }));
  apply3(ctx);
  applyQuoteLabel(ctx);
  const modules = moduleLifecycle(ctx, {
    btw: client_exports,
    annotations: apply,
    reasoningShortcuts: apply2
  });
  let receivedSettings = false;
  await ctx.inject(["configForms"], async (scope) => {
    const forms = scope.get("configForms");
    const form = forms.get(SETTINGS_NAMESPACE);
    const refresh = () => {
      const value = form.getSnapshot().value;
      if (value === void 0) return;
      receivedSettings = true;
      return modules.update(moduleSettings(value));
    };
    scope.effect(() => form.subscribe(refresh));
    await refresh();
  }).await();
  if (!receivedSettings) await modules.update(moduleSettings(config));
}

const SIDECHAT_CSS = "/* src/sidechat/client/views.module.css */\n.views_root {\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n  height: 100%;\n  min-width: 0;\n  min-height: 0;\n  background: var(--dsw-alias-bg-base);\n  isolation: isolate;\n}\n.views_notice {\n  margin: 0;\n  padding: 12px 16px;\n  color: var(--dsw-alias-label-secondary);\n  font-size: var(--dsh-content-font-size-secondary, 13px);\n}\n.views_titleIcon {\n  display: inline-flex;\n  flex-shrink: 0;\n  align-items: center;\n  justify-content: center;\n  width: 16px;\n  height: 16px;\n}\n.views_guideEntry {\n  display: flex;\n  gap: 14px;\n  align-items: center;\n  box-sizing: border-box;\n  width: 100%;\n  min-height: 56px;\n  padding: 14px 20px;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  text-align: left;\n  background: var(--dsw-alias-bg-layer-1);\n  border: 0.5px solid var(--dsw-alias-border-l3);\n  border-radius: var(--dsl-guide-entry-radius, var(--dsw-radius-xl));\n  cursor: pointer;\n}\n@media (hover: hover) {\n  .views_guideEntry:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n  }\n}\n.views_guideIcon {\n  display: flex;\n  flex: none;\n  align-items: center;\n  justify-content: center;\n  width: 26px;\n  height: 26px;\n}\n.views_guideText {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  gap: 3px;\n  min-width: 0;\n}\n.views_guideTitle {\n  overflow: hidden;\n  font-size: 14px;\n  line-height: 1.4;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n.views_guideDescription {\n  overflow: hidden;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n  line-height: 1.4;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n.views_selectionAction {\n  padding: 5px 10px;\n  border: 0;\n  border-inline-start: 0.5px solid var(--dsw-alias-border-l3);\n  border-radius: 0;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: var(--dsw-font-xs-13);\n  white-space: nowrap;\n  cursor: pointer;\n}\n.views_selectionAction:focus-visible {\n  background: var(--dsw-alias-button-floating-hover);\n}\n@media (hover: hover) {\n  .views_selectionAction:hover {\n    background: var(--dsw-alias-button-floating-hover);\n  }\n}\n.views_assistantAction {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: calc(28px + var(--dsh-content-font-delta, 0px));\n  height: calc(28px + var(--dsh-content-font-delta, 0px));\n  padding: 6px;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  cursor: pointer;\n}\n.views_assistantAction svg {\n  flex: none;\n  width: calc(16px + var(--dsh-content-font-delta, 0px));\n  height: calc(16px + var(--dsh-content-font-delta, 0px));\n}\n@media (hover: hover) {\n  .views_assistantAction:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n    color: var(--dsw-alias-label-secondary);\n  }\n}\n.views_dialogInput {\n  box-sizing: border-box;\n  width: 100%;\n  height: 44px;\n  padding: 7px 14px;\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  border-radius: var(--dsw-radius-lg);\n  outline: none;\n  background: transparent;\n  font-size: 14px;\n  font-weight: 400;\n  line-height: 22px;\n  color: var(--dsw-alias-label-primary);\n}\n.views_dialogInput:disabled {\n  color: var(--dsw-alias-label-dimmed);\n}\n.views_dialogError {\n  margin-top: 8px;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-state-error-primary);\n}\n.views_dialogStatus {\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-secondary);\n}\n.views_dangerAction:not(:disabled) {\n  color: var(--dsw-alias-state-error-primary);\n}\n.views_activityList {\n  margin: 0 0 8px;\n  padding-left: 18px;\n  font-size: 13px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-primary);\n}\n.views_activityList li {\n  overflow-wrap: anywhere;\n}\n@media (pointer: coarse) {\n  .views_dialogInput {\n    font-size: 16px;\n  }\n}\n";
return module.exports;}});
