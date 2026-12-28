import { z } from 'zod'

// Use .loose() (passthrough) to tolerate unknown extra fields.
// The validator reports unknown fields separately, so these schemas stay lenient.

const entryBase = {
  cwd: z.string(),
  entrypoint: z.string(),
  gitBranch: z.string(),
  isSidechain: z.boolean(),
  parentUuid: z.string().nullable(),
  sessionId: z.string(),
  timestamp: z.string(),
  userType: z.string(),
  uuid: z.string(),
  version: z.string(),
}

const assistant = z.object({
  ...entryBase,
  type: z.literal('assistant'),
  message: z.object({
    role: z.string(),
    id: z.string(),
    model: z.string(),
    type: z.string(),
    stop_reason: z.string().nullable(),
    stop_sequence: z.string().nullable(),
    stop_details: z.unknown().refine((v) => v !== undefined),
    usage: z.unknown().refine((v) => v !== undefined),
  }).loose(),
  agentId: z.string().optional(),
  agentName: z.string().optional(),
  teamName: z.string().optional(),
  slug: z.string().optional(),
  sessionKind: z.string().optional(),
  session_id: z.string().optional(),
  requestId: z.string().optional(),
  isApiErrorMessage: z.boolean().optional(),
  apiErrorStatus: z.number().optional(),
  error: z.unknown().optional(),
  attributionAgent: z.string().optional(),
  attributionSkill: z.string().optional(),
  attributionPlugin: z.string().optional(),
  attributionMcpServer: z.string().optional(),
  attributionMcpTool: z.string().optional(),
}).loose()
const user = z.object({
  ...entryBase,
  type: z.literal('user'),
  message: z.object({ role: z.string() }).loose(),
  agentId: z.string().optional(),
  agentName: z.string().optional(),
  teamName: z.string().optional(),
  slug: z.string().optional(),
  sessionKind: z.string().optional(),
  session_id: z.string().optional(),
  interruptedMessageId: z.string().optional(),
  isCompactSummary: z.boolean().optional(),
  isMeta: z.boolean().optional(),
  isVisibleInTranscriptOnly: z.boolean().optional(),
  mcpMeta: z.unknown().optional(),
  origin: z
    .object({
      kind: z.string(),
      from: z.string().optional(),
      senderTaskId: z.string().optional(),
    })
    .loose()
    .optional(),
  permissionMode: z.string().optional(),
  planContent: z.string().optional(),
  promptId: z.string().optional(),
  promptSource: z.string().optional(),
  queuePriority: z.string().optional(),
  sourceToolAssistantUUID: z.string().optional(),
  sourceToolUseID: z.string().optional(),
  toolDenialKind: z.string().optional(),
  toolEndsTurn: z.boolean().optional(),
  toolUseResult: z.unknown().optional(),
}).loose()
const attachment = z.object({
  ...entryBase,
  type: z.literal('attachment'),
  attachment: z.object({}).loose(),
  agentId: z.string().optional(),
  agentName: z.string().optional(),
  teamName: z.string().optional(),
  slug: z.string().optional(),
  sessionKind: z.string().optional(),
  session_id: z.string().optional(),
}).loose()
const system = z.object({
  ...entryBase,
  type: z.literal('system'),
  subtype: z.string(),
  agentId: z.string().optional(),
  agentName: z.string().optional(),
  teamName: z.string().optional(),
  slug: z.string().optional(),
  sessionKind: z.string().optional(),
  session_id: z.string().optional(),
  compactMetadata: z.unknown().optional(),
  content: z.unknown().optional(),
  durationMs: z.number().optional(),
  error: z.unknown().optional(),
  hasOutput: z.boolean().optional(),
  hookAdditionalContext: z.unknown().optional(),
  hookCount: z.number().optional(),
  hookErrors: z.unknown().optional(),
  hookInfos: z.unknown().optional(),
  isMeta: z.boolean().optional(),
  level: z.string().optional(),
  logicalParentUuid: z.string().optional(),
  maxRetries: z.number().optional(),
  messageCount: z.number().optional(),
  pendingBackgroundAgentCount: z.number().optional(),
  pendingWorkflowCount: z.number().optional(),
  preventedContinuation: z.boolean().optional(),
  retryAttempt: z.number().optional(),
  retryInMs: z.number().optional(),
  stopReason: z.string().optional(),
  toolUseID: z.string().optional(),
}).loose()
const mode = z.object({ type: z.literal('mode'), mode: z.string(), sessionId: z.string() })
const permissionMode = z.object({ type: z.literal('permission-mode'), permissionMode: z.string(), sessionId: z.string() })
const aiTitle = z.object({ type: z.literal('ai-title'), aiTitle: z.string(), sessionId: z.string() })
const agentName = z.object({ type: z.literal('agent-name'), agentName: z.string(), sessionId: z.string() })
const agentSetting = z.object({ type: z.literal('agent-setting'), agentSetting: z.string(), sessionId: z.string() })
const relocated = z.object({ type: z.literal('relocated'), relocatedCwd: z.string(), sessionId: z.string() })
const lastPrompt = z.object({ type: z.literal('last-prompt'), leafUuid: z.string(), sessionId: z.string(), lastPrompt: z.string().optional() })
const worktreeState = z.object({ type: z.literal('worktree-state'), worktreeSession: z.object({}).loose().nullable(), sessionId: z.string() })
const bridgeSession = z.object({ type: z.literal('bridge-session'), bridgeSessionId: z.string(), lastSequenceNum: z.number(), sessionId: z.string() })
const queueOperation = z.object({ type: z.literal('queue-operation'), operation: z.string(), sessionId: z.string(), timestamp: z.string(), content: z.unknown().optional() })
const prLink = z.object({ type: z.literal('pr-link'), prNumber: z.number(), prRepository: z.string(), prUrl: z.string(), sessionId: z.string(), timestamp: z.string() })
const frameLink = z.object({ type: z.literal('frame-link'), frameUrl: z.string(), path: z.string(), sessionId: z.string(), timestamp: z.string() })
const fileHistorySnapshot = z.object({ type: z.literal('file-history-snapshot'), isSnapshotUpdate: z.boolean(), messageId: z.string(), snapshot: z.object({}).loose() })
const started = z.object({ type: z.literal('started'), key: z.string(), agentId: z.string() })
const result = z.object({
  type: z.literal('result'),
  key: z.string(),
  agentId: z.string(),
  // A bare z.unknown() accepts a missing `result` key as undefined.
  // The parser guard requires the key via `'result' in v`, so require it here too.
  result: z.unknown().refine((v) => v !== undefined, {
    error: 'result field is required',
  }),
})

const costState = z.object({
  type: z.literal('cost-state'),
  sessionId: z.string(),
  totalCostUSD: z.number(),
  totalAPIDuration: z.number(),
  totalAPIDurationWithoutRetries: z.number(),
  totalToolDuration: z.number(),
  totalLinesAdded: z.number(),
  totalLinesRemoved: z.number(),
  totalDuration: z.number(),
  startTime: z.number(),
  modelUsage: z.object({}).loose(),
  hasUnknownModelCost: z.boolean(),
})
const atisLatch = z.object({
  type: z.literal('atis-latch'),
  atis: z.string(),
  sessionId: z.string(),
})
const sessionOwner = z.object({
  type: z.literal('session-owner'),
  accountUuid: z.string(),
  organizationUuid: z.string(),
  via: z.string().optional(),
  sessionId: z.string(),
})
const callStarted = z.object({
  type: z.literal('call-started'),
  sessionId: z.string(),
  timestamp: z.string(),
  toolUseId: z.string(),
  name: z.string(),
  input: z.object({}).loose(),
  promptUuid: z.string(),
  lastRowUuid: z.string(),
})
const dataFlowRecords = z.object({
  type: z.literal('data-flow-records'),
  v: z.number(),
  sessionId: z.string(),
  records: z.array(z.unknown()),
  snapshot: z.boolean().optional(),
  agentId: z.string().optional(),
})
const dataFlowIncomplete = z.object({
  type: z.literal('data-flow-incomplete'),
  v: z.number(),
  sessionId: z.string(),
  codes: z.array(z.unknown()),
  agentId: z.string().optional(),
})
const toolsUsed = z.object({
  type: z.literal('tools-used'),
  tools: z.array(z.unknown()),
  sessionId: z.string(),
})
const fileHistoryDelta = z.object({
  type: z.literal('file-history-delta'),
  messageId: z.string(),
  snapshotMessageId: z.string(),
  trackingPath: z.string(),
  backup: z.object({}).loose(),
  timestamp: z.string(),
})
const forkContextRef = z.object({
  type: z.literal('fork-context-ref'),
  agentId: z.string(),
  parentSessionId: z.string(),
  parentLastUuid: z.string(),
  contextLength: z.number(),
})
const derivedFrom = z.object({
  type: z.literal('derived-from'),
  v: z.number(),
  sessionId: z.string(),
  sessions: z.array(z.unknown()),
})
const continuedIn = z.object({
  type: z.literal('continued-in'),
  timestamp: z.string(),
  sessionId: z.string(),
  continuedInSessionId: z.string(),
})
const declinedCall = z.object({
  type: z.literal('declined-call'),
  sessionId: z.string(),
  call: z.object({}).loose(),
})
const artifactAutoreactLedger = z.object({
  type: z.literal('artifact-autoreact-ledger'),
  v: z.number(),
  sessionId: z.string(),
  accountUuid: z.string(),
  artifacts: z.object({}).loose(),
})

const apiRequest = z.object({
  type: z.literal('api-request'),
  sessionId: z.string(),
  id: z.string(),
  timestamp: z.string(),
  version: z.string(),
  querySource: z.string(),
  shapeHash: z.string(),
  requestDigest: z.string(),
  params: z.object({}).loose(),
  thread: z.object({}).loose(),
  echoWireToolInputs: z.boolean(),
  keep: z.number(),
  tail: z.array(z.unknown()),
  cacheControl: z.array(z.unknown()),
  account: z.string().optional(),
  base: z.string().optional(),
  agentId: z.string().optional(),
})
const apiRequestBlob = z.object({ type: z.literal('api-request-blob'), sessionId: z.string(), hash: z.string(), message: z.object({}).loose(), agentId: z.string().optional() })
const apiRequestShape = z.object({ type: z.literal('api-request-shape'), sessionId: z.string(), shapeHash: z.string(), timestamp: z.string(), version: z.string(), shape: z.object({}).loose(), agentId: z.string().optional() })
const apiRequestRoute = z.object({ type: z.literal('api-request-route'), sessionId: z.string(), provider: z.string(), credential: z.string() })

/** Type string to the public zod schema. */
export const entrySchemas = {
  assistant, user, attachment, system, mode,
  'permission-mode': permissionMode,
  'ai-title': aiTitle,
  'agent-name': agentName,
  'agent-setting': agentSetting,
  relocated,
  'last-prompt': lastPrompt,
  'worktree-state': worktreeState,
  'bridge-session': bridgeSession,
  'queue-operation': queueOperation,
  'pr-link': prLink,
  'frame-link': frameLink,
  'file-history-snapshot': fileHistorySnapshot,
  started, result,
  'cost-state': costState,
  'atis-latch': atisLatch,
  'session-owner': sessionOwner,
  'call-started': callStarted,
  'data-flow-records': dataFlowRecords,
  'data-flow-incomplete': dataFlowIncomplete,
  'tools-used': toolsUsed,
  'file-history-delta': fileHistoryDelta,
  'fork-context-ref': forkContextRef,
  'derived-from': derivedFrom,
  'continued-in': continuedIn,
  'declined-call': declinedCall,
  'artifact-autoreact-ledger': artifactAutoreactLedger,
  'api-request': apiRequest,
  'api-request-blob': apiRequestBlob,
  'api-request-shape': apiRequestShape,
  'api-request-route': apiRequestRoute,
} as const

/** Names of the known types. */
export const KNOWN_TYPES = Object.keys(entrySchemas)

/**
 * Returns the schema of the given type, or `undefined` if unknown.
 *
 * @param type - Discriminator
 */
export function knownTypeSchema(type: string): z.ZodType | undefined {
  return Object.hasOwn(entrySchemas, type)
    ? (entrySchemas as Record<string, z.ZodType>)[type]
    : undefined
}
