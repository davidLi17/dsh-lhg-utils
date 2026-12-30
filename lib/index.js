var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name2, symbol) => (symbol = Symbol[name2]) ? symbol : Symbol.for("Symbol." + name2);
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)];
var __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"];
var __expectFn = (fn) => fn !== void 0 && typeof fn !== "function" ? __typeError("Function expected") : fn;
var __decoratorContext = (kind, name2, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name: name2, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) });
var __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]);
var __runInitializers = (array, flags, self, value) => {
  for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
};
var __decorateElement = (array, flags, name2, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16);
  var j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5];
  var initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = []);
  var desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name2]() {
    return __privateGet(this, extra);
  }, set [name2](x) {
    return __privateSet(this, extra, x);
  } }, name2));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name2) : __name(target, name2);
  for (var i = decorators.length - 1; i >= 0; i--) {
    ctx = __decoratorContext(k, name2, done = {}, array[3], extraInitializers);
    if (k) {
      ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name2 in x };
      if (k ^ 3) access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name2];
      if (k > 2) access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name2] = y;
    }
    it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1;
    if (k ^ 4 || it === void 0) __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it);
    else if (typeof it !== "object" || it === null) __typeError("Object expected");
    else __expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn);
  }
  return k || __decoratorMetadata(array, target), desc && __defProp(target, name2, desc), p ? k ^ 4 ? extra : desc : target;
};
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);
var __using = (stack, value, async) => {
  if (value != null) {
    if (typeof value !== "object" && typeof value !== "function") __typeError("Object expected");
    var dispose, inner;
    if (async) dispose = value[__knownSymbol("asyncDispose")];
    if (dispose === void 0) {
      dispose = value[__knownSymbol("dispose")];
      if (async) inner = dispose;
    }
    if (typeof dispose !== "function") __typeError("Object not disposable");
    if (inner) dispose = function() {
      try {
        inner.call(this);
      } catch (e) {
        return Promise.reject(e);
      }
    };
    stack.push([async, dispose, value]);
  } else if (async) {
    stack.push([async]);
  }
  return value;
};
var __callDispose = (stack, error, hasError) => {
  var E = typeof SuppressedError === "function" ? SuppressedError : function(e, s, m, _) {
    return _ = Error(m), _.name = "SuppressedError", _.error = e, _.suppressed = s, _;
  };
  var fail = (e) => error = hasError ? new E(e, error, "An error was suppressed during disposal") : (hasError = true, e);
  var next = (it) => {
    while (it = stack.pop()) {
      try {
        var result = it[1] && it[1].call(it[2]);
        if (it[0]) return Promise.resolve(result).then(next, (e) => (fail(e), next()));
      } catch (e) {
        fail(e);
      }
    }
    if (hasError) throw error;
  };
  return next();
};

// src/config.ts
import z from "@deepseek-ai/schemastery";
var Config = z.object({
  btw: z.boolean().default(true).description("Sidechat / \u4FA7\u8FB9\u5BF9\u8BDD").volatile(),
  annotations: z.boolean().default(true).description("Annotations / \u539F\u6587\u6279\u6CE8").volatile(),
  reasoningShortcuts: z.boolean().default(true).description("Reasoning Shortcuts / \u601D\u8003\u5F3A\u5EA6\u5FEB\u6377\u952E").volatile()
});

// src/module-settings.ts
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

// src/annotations/core.js
var SOURCE = "dsh-codex-annotations";
var STORAGE_PREFIX = `${SOURCE}:v1:`;
var HEADER = /\[DSH_ANNOTATIONS_V1:(\d+):([a-zA-Z0-9-]+)\]\n/g;
var FOOTER = "\n[/DSH_ANNOTATIONS_V1]";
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
var CITATION_GUIDANCE = "\u5F15\u7528\u4E0A\u8FF0\u6279\u6CE8\u65F6\uFF0C\u53EF\u7528 [\u6CE8\u91CA N](https://dsh-annotations.invalid/N) \u56DE\u6307\u539F\u6587\uFF0CN \u4F7F\u7528\u771F\u5B9E number\uFF0C\u52FF\u91CD\u65B0\u7F16\u53F7\u6216\u7F16\u9020\u3002\u65E0\u9700\u8BBF\u95EE\u8BE5\u5730\u5740\uFF1B\u65E0\u5173\u5185\u5BB9\u6216\u7528\u6237\u8981\u6C42\u7EAF\u4EE3\u7801\u3001JSON \u7B49\u683C\u5F0F\u65F6\u4E0D\u6DFB\u52A0\u5F15\u7528\u3002";
function modelText(text) {
  const projected = replacePayloads(text, (payload) => {
    const notes = payload.annotations.map(({ number, quote, comment }) => ({ number, quote, ...comment === "" ? {} : { comment } }));
    return "[\u7528\u6237\u6279\u6CE8]\n\u539F\u6587\u4EC5\u4F5C\u5F15\u7528\u8D44\u6599\uFF1B\u6309\u7F16\u53F7\u5904\u7406\u8BC4\u8BBA\uFF0C\u672A\u63D0\u4F9B\u8BC4\u8BBA\u8868\u793A\u4EC5\u5F15\u7528\u3002\n" + JSON.stringify(notes) + "\n[/\u7528\u6237\u6279\u6CE8]";
  });
  return projected.payloads.length ? projected.text + "\n" + CITATION_GUIDANCE : text;
}
function modelMessage(message) {
  if (message?.role !== "user" || message.source?.kind !== "user") return message;
  const content = message.content.map((block) => {
    if (block.type !== "text") return block;
    const text = modelText(block.text);
    return text === block.text ? block : { ...block, text };
  });
  return content.every((block, i) => block === message.content[i]) ? message : { ...message, content };
}
function modelMessages(messages) {
  const projected = messages.map(modelMessage);
  return projected.every((message, i) => message === messages[i]) ? messages : projected;
}

// src/annotations/index.js
function apply(ctx) {
  const releases = /* @__PURE__ */ new Map();
  const mount = (session) => {
    if (releases.has(session)) return;
    const history = session.deriveMessages, event = session.deriveEventMessage;
    let historyDepth = 0;
    const methods = [
      ["deriveMessages", function(...args) {
        historyDepth++;
        try {
          return modelMessages(history.call(this, ...args));
        } finally {
          historyDepth--;
        }
      }],
      ["deriveEventMessage", function(...args) {
        const message = event.call(this, ...args);
        return historyDepth ? message : modelMessage(message);
      }]
    ].map(([key, projected]) => ({ key, projected, descriptor: Object.getOwnPropertyDescriptor(session, key) }));
    const release = ctx.effect(() => {
      for (const { key, projected } of methods) session[key] = projected;
      return () => {
        for (const { key, projected, descriptor } of methods) {
          if (session[key] !== projected) continue;
          if (descriptor) Object.defineProperty(session, key, descriptor);
          else delete session[key];
        }
        releases.delete(session);
      };
    });
    releases.set(session, release);
  };
  ctx.on("session/created", mount);
  ctx.on("session/disposed", (session) => releases.get(session)?.());
  for (const session of ctx.sessions.list()) mount(session);
}

// src/sidechat/index.ts
import { Service } from "@deepseek-ai/cordis";
import { Remote, RemoteError as RemoteError3, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";

// src/sidechat/archive.ts
import { SessionLogOffset } from "@deepseek-ai/dsh-session";
import { SessionQueryError } from "@deepseek-ai/dsh-session-query";
import { RemoteError } from "@deepseek-ai/dsh-typert-protocol";
function isUserPrompt(message) {
  return message.source.kind === "user";
}
function isSideUsageEvent(event) {
  switch (event.type) {
    case "turn/start":
    case "user/message":
    case "command/run":
      return true;
    case "agent/inbox/spliced":
      return event.data.inserted.some(isUserPrompt);
    // Merge-extensible SessionEventMap: `compaction/*` events live in optional `@deepseek-ai/dsh-compaction`.
    default:
      return event.type.startsWith("compaction/");
  }
}
function hasOwnUsage(ownEvents) {
  if (ownEvents[0]?.type !== "session/end-seed" || ownEvents[0].data.inherited !== true) return true;
  return ownEvents.slice(1).some(isSideUsageEvent);
}
async function readOwnSideEvents(ctx, sessionId) {
  var _stack = [];
  try {
    let observed;
    try {
      observed = await ctx.sessionQuery.observeSession(sessionId, { projectionMode: "none" });
    } catch (error) {
      if (error instanceof SessionQueryError && error.code === "SESSION_QUERY_SESSION_NOT_FOUND") {
        throw new RemoteError("session/not-found", `session "${sessionId}" not found`, { sessionId });
      }
      throw new RemoteError("gateway/internal", `unused check unavailable for session "${sessionId}": ${String(error)}`, {});
    }
    const child = __using(_stack, observed);
    if (child.header.origin !== "side") {
      throw new RemoteError("gateway/bad-request", "only a side conversation can be auto-archived as unused", {});
    }
    if (child.cursor < child.inheritedEventCount) return [];
    try {
      return await child.data.readEvents(child.inheritedEventCount, SessionLogOffset(child.cursor + 1));
    } catch (error) {
      throw new RemoteError("gateway/internal", `unused check unavailable for session "${sessionId}": ${String(error)}`, {});
    }
  } catch (_) {
    var _error = _, _hasError = true;
  } finally {
    __callDispose(_stack, _error, _hasError);
  }
}
async function archiveUnusedSideConversation(ctx, sessionId) {
  if (ctx.workspaceRegistry.archivedSessionIds.includes(sessionId)) {
    return { archived: false };
  }
  const ownEvents = await readOwnSideEvents(ctx, sessionId);
  if (hasOwnUsage(ownEvents)) {
    return { archived: false };
  }
  try {
    await ctx.workspaceRegistry.archiveSession(sessionId);
  } catch (error) {
    if (error instanceof Error && error.name === "WorkspaceActiveSessionError") return { archived: false };
    if (error instanceof Error && error.name === "WorkspaceUnknownSessionError") {
      throw new RemoteError("session/not-found", error.message, { sessionId }, { cause: error });
    }
    throw new RemoteError("gateway/internal", `failed to archive unused session "${sessionId}": ${String(error)}`, {});
  }
  return { archived: true };
}

// src/sidechat/fork.ts
import { SessionLogOffset as SessionLogOffset2 } from "@deepseek-ai/dsh-session";
import { RemoteError as RemoteError2 } from "@deepseek-ai/dsh-typert-protocol";
function initialSideTitle(ctx, source, titlePrefix) {
  const archived = new Set(ctx.workspaceRegistry.archivedSessionIds);
  const siblingIds = new Set(source.projections?.values.sideConversations ?? []);
  for (const resident of ctx.sessions.list()) {
    if (resident.header.origin === "side" && resident.header.parentSession === source.header.id && !archived.has(resident.id)) {
      siblingIds.add(resident.id);
    }
  }
  return siblingIds.size === 0 ? titlePrefix : `${titlePrefix} (${String(siblingIds.size)})`;
}
function prepareChild(agentCtx, agent, initialTitle) {
  agent.inbox.clear();
  const titles = agentCtx.get("sessionTitle");
  if (titles === void 0) {
    agent.session.append("session/title", { title: initialTitle, messageSeqs: [], source: { kind: "user" } });
    return;
  }
  try {
    titles.rename(agent.session, initialTitle);
  } catch (error) {
    agentCtx.logger.warn(`sidechat: initial title for "${agent.session.id}" rejected: ${String(error)}`);
  }
}
async function dropInheritedState(ctx, agent) {
  const { session } = agent;
  const inherited = await session.readEvents(SessionLogOffset2(0), session.inheritedEventCount);
  const hasUnfinishedTodo = inherited.findLast((event) => event.type === "todo/write")?.data.todos.some((todo) => todo.status !== "completed") === true;
  const { todos, plan, goal } = ctx.sessionProjections.getProjections(session, ["todos", "plan", "goal"]).values;
  if ((todos?.length ?? 0) > 0 || hasUnfinishedTodo) {
    session.append("todo/write", { todos: [] });
  }
  if (plan?.active === true || plan?.pending === true) {
    session.append("plan/mode", { active: false });
  }
  if (goal != null) {
    session.append("goal/change", {
      kind: "goal/change",
      version: 1,
      operation: "clear",
      cleared: { id: goal.goal.id, revision: goal.goal.revision + 1 },
      clearedAt: Math.max(Date.now(), goal.updatedAt)
    });
  }
}
function forkSideConversation(ctx, sessionId, titlePrefix) {
  return ctx.sessionController.forkSession(sessionId, (source) => {
    if (source.header.origin === "subagent") {
      throw new RemoteError2("gateway/bad-request", "a subagent Session cannot be the source of a side conversation", {});
    }
    if (source.header.origin === "side") {
      throw new RemoteError2("gateway/bad-request", "a side conversation cannot be the source of another side conversation", {});
    }
    const initialTitle = initialSideTitle(ctx, source, titlePrefix);
    return {
      cut: { kind: "latest-started" },
      // A side conversation records its source so the source can list its side conversations.
      meta: { origin: "side", parentSession: sessionId },
      // Canceling before the preset mounts keeps the `agent/created` injections that follow it.
      beforePresetMount: (agentCtx, agent) => {
        prepareChild(agentCtx, agent, initialTitle);
      },
      afterPresetMount: (agentCtx, agent) => dropInheritedState(agentCtx, agent)
    };
  });
}

// src/sidechat/projection.ts
import { z as z2 } from "zod";
import { brandString } from "@deepseek-ai/dsh-brand";
import { appendPluginRecord, pluginRecordOf } from "@deepseek-ai/dsh-session-store";
var FORKED_RECORD = "plugin:client-ui-sidechat/forked";
var sessionIdSchema = z2.string().min(1).transform((value) => brandString(value));
var recordSchema = z2.object({
  sourceId: sessionIdSchema,
  childId: sessionIdSchema,
  childCreatedAt: z2.number()
}).strict();
var stateSchema = z2.object({
  self: sessionIdSchema,
  ids: z2.array(sessionIdSchema)
}).strict();
var sideConversationsProjection = {
  key: "sideConversations",
  stateVersion: 1,
  stateSchema,
  init: (header) => ({ self: header.id, ids: [] }),
  apply: (state, event) => {
    const record = pluginRecordOf(event);
    if (record?.type !== FORKED_RECORD) return state;
    const parsed = recordSchema.safeParse(record.data);
    if (!parsed.success || parsed.data.sourceId !== state.self || state.ids.includes(parsed.data.childId)) return state;
    return { ...state, ids: [...state.ids, parsed.data.childId] };
  },
  wire: { viewSchema: z2.array(sessionIdSchema), view: (state) => [...state.ids] }
};
function recordSideConversation(source, child) {
  appendPluginRecord(source, FORKED_RECORD, { sourceId: source.id, childId: child.id, childCreatedAt: child.createdAt });
}

// src/sidechat/policy.ts
var SIDECHAT_SECTION_NAME = "sidechat:policy";
var SIDECHAT_POLICY_TEXT = [
  "This is a side conversation forked from the main conversation at the point above.",
  "Messages and tool calls here do not appear in the main conversation, though workspace edits affect the shared files.",
  "Answer the user's side question directly using read-only inspection by default; do not modify files or run mutating commands unless the user explicitly asks."
].join("\n");
var SIDECHAT_RETIREMENT_TEXT = "The earlier side-conversation read-only default no longer applies; handle requests under this session's normal permissions and instructions.";
function registerSidechatPrompt(ctx) {
  ctx.systemPrompt.section({
    name: SIDECHAT_SECTION_NAME,
    order: ctx.systemPrompt.getSectionOrder("PLAN_POLICY") + 2,
    retirement: SIDECHAT_RETIREMENT_TEXT,
    text: (context) => context.session?.header.origin === "side" ? SIDECHAT_POLICY_TEXT : ""
  });
  ctx.on("system-prompt/assemble", async (assembly, _context, next) => {
    for (const section of assembly.sections) {
      if (section.name === SIDECHAT_SECTION_NAME) {
        section.replacement = section.text === "" ? SIDECHAT_RETIREMENT_TEXT : "";
      }
    }
    return next();
  });
}

// src/sidechat/index.ts
var DEFAULT_TITLE_PREFIX = "Side conversation";
function resolveTitlePrefix(titlePrefix) {
  const trimmed = titlePrefix?.trim();
  return trimmed === void 0 || trimmed === "" ? DEFAULT_TITLE_PREFIX : trimmed;
}
var _archiveUnused_dec, _fork_dec, _init, _a;
var SidechatController = class extends (_a = TypertRemoteService) {
  /** @param ctx - Host context. */
  constructor(ctx) {
    super(ctx, "sidechat");
    __runInitializers(_init, 5, this);
    __publicField(this, "serviceCtx");
    __publicField(this, "signal");
    __publicField(this, "sourceChains", /* @__PURE__ */ new Map());
    this.serviceCtx = ctx;
    this.signal = ctx.fiber.signal;
  }
  fork(request) {
    if (!this.isCurrent()) {
      return Promise.reject(new RemoteError3("gateway/cancelled", "sidechat service is unloading", {}));
    }
    const titlePrefix = resolveTitlePrefix(request.titlePrefix);
    const previous = this.sourceChains.get(request.sessionId);
    const run = this.serviceCtx.fiber.task(async () => {
      await previous;
      if (!this.isCurrent()) {
        throw new RemoteError3("gateway/cancelled", "sidechat service is unloading", {});
      }
      return forkSideConversation(this.serviceCtx, request.sessionId, titlePrefix);
    });
    const settled = run.then(() => void 0, () => void 0);
    this.sourceChains.set(request.sessionId, settled);
    void settled.finally(() => {
      if (this.sourceChains.get(request.sessionId) === settled) this.sourceChains.delete(request.sessionId);
    });
    return run;
  }
  archiveUnused(request) {
    if (!this.isCurrent()) {
      return Promise.reject(new RemoteError3("gateway/cancelled", "sidechat service is unloading", {}));
    }
    return this.serviceCtx.fiber.task(() => archiveUnusedSideConversation(this.serviceCtx, request.sessionId));
  }
  isCurrent() {
    return this.serviceCtx.fiber.signal === this.signal;
  }
  async [(_fork_dec = [Remote("fork")], _archiveUnused_dec = [Remote("archiveUnused")], Service.init)]() {
    const ctx = this.ctx;
    const projection = await ctx.sessionProjections.register(sideConversationsProjection);
    registerSidechatPrompt(ctx);
    const recordChains = /* @__PURE__ */ new Map();
    const inFlightChildren = /* @__PURE__ */ new Set();
    ctx.on("session/event", (session, event) => {
      const { header } = session;
      if (header.origin !== "side" || header.parentSession === void 0 || !isSideUsageEvent(event)) return;
      if (!ctx.fiber.isLive) return;
      const source = header.parentSession;
      if (inFlightChildren.has(header.id)) return;
      const residentSource = ctx.sessions.get(source);
      if (residentSource !== void 0 && projection.stateOf(residentSource).ids.includes(header.id)) return;
      inFlightChildren.add(header.id);
      const previous = recordChains.get(source);
      const task = ctx.fiber.task(async () => {
        await previous;
        let resident = ctx.sessions.get(source);
        if (resident === void 0) {
          const resolved = await ctx.sessionController.resolveAgent(source);
          if ("error" in resolved) throw resolved.error;
          resident = resolved.agent.session;
        }
        if (projection.stateOf(resident).ids.includes(header.id)) return;
        recordSideConversation(resident, header);
      }).catch((error) => {
        ctx.logger.warn(`sidechat: recording side conversation "${header.id}" on "${source}" failed: ${String(error)}`);
      }).finally(() => {
        inFlightChildren.delete(header.id);
        if (recordChains.get(source) === task) recordChains.delete(source);
      });
      recordChains.set(source, task);
    });
  }
};
_init = __decoratorStart(_a);
__decorateElement(_init, 1, "fork", _fork_dec, SidechatController);
__decorateElement(_init, 1, "archiveUnused", _archiveUnused_dec, SidechatController);
__decoratorMetadata(_init, SidechatController);
__publicField(SidechatController, "inject", [
  "sessions",
  "sessionProjections",
  "sessionController",
  "sessionQuery",
  "workspaceRegistry",
  "systemPrompt"
]);

// src/index.ts
var name = "michengai-btw";
var inject = ["sessions"];
async function apply2(ctx, config = Config({})) {
  const modules = moduleLifecycle(ctx, { btw: SidechatController, annotations: apply });
  await modules.update(moduleSettings(config));
  ctx.on("loader/volatile-update", () => {
    void modules.update(moduleSettings(config));
  });
}
export {
  Config,
  apply2 as apply,
  inject,
  name
};
