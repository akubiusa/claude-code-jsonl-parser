import { z } from 'zod'

// Use .loose() (passthrough) to tolerate unknown extra fields.
// The validator reports unknown fields separately, so these schemas stay lenient.

const toolLimits = z.object({
  tools: z.array(z.string()).optional(),
  disallowedTools: z.array(z.string()).optional(),
}).loose()

const rateLimitShape = {
  status: z.string(),
  rateLimitType: z.string(),
  overageStatus: z.string(),
  overageDisabledReason: z.string(),
  isUsingOverage: z.boolean(),
  resetsAt: z.number(),
}
const quotaLimits = z.object({
  ...rateLimitShape,
  unifiedRateLimitFallbackAvailable: z.boolean(),
  upgradePaths: z.array(z.string()).optional(),
  lowPriorityOffer: z.string().optional(),
  lowPriorityMaxWaitSeconds: z.number().optional(),
  lowPriorityRetryAfterSeconds: z.number().optional(),
}).loose()
const apiErrorParams = z.object({
  plan_limit_line: z.string().optional(),
  rate_limit_info: z.object(rateLimitShape).loose(),
}).loose()
const inputTransformation = z.object({ path: z.string(), reason: z.string(), type: z.string() }).loose()
const renderedContent = z.object({ content: z.string() }).loose()
const commandRun = z.object({ command: z.string(), args: z.string() }).loose()
const turnPosition = z.object({ turnIndex: z.number(), promptIndex: z.number() }).loose()
const invokedSkill = z.object({ name: z.string(), path: z.string() }).loose()
const permissionDecision = z.object({
  decision: z.string(),
  source: z.string(),
  reasonType: z.string().optional(),
  reasonCode: z.string().optional(),
  ruleSource: z.string().optional(),
  grantScope: z.string().optional(),
  circuitBreaker: z.string().optional(),
  classifierCategory: z.string().optional(),
  hookFraming: z.object({ lead: z.string() }).loose().optional(),
  textBesideOwnRows: z.boolean().optional(),
}).loose()
const executedInput = z.object({ sources: z.array(z.string()) }).loose()
const serverClassifierContext = z.object({
  request: z.string(),
  context: z.object({
    live_cwd: z.string(),
    platform: z.string(),
    git_state: z.record(z.string(), z.unknown()),
  }).loose(),
}).loose()
const toolResultFileRefusal = z.object({ reason: z.string(), matches: z.number().optional() }).loose()
const notificationsRead = z.object({
  session: z.string(),
  link: z.string(),
  messages: z.array(z.unknown()),
  onlyAutomated: z.boolean().optional(),
}).loose()
const toolResultRemedy = z.object({
  kind: z.string(),
  long_sleep: z.boolean().optional(),
  removal_risk: z.string().optional(),
  tool: z.string().optional(),
}).loose()
const toolRefusal = z.object({
  advice: z.string().optional(),
  lead: z.string().optional(),
  only_names_call: z.boolean().optional(),
}).loose()
const hookFeedback = z.object({ event: z.string(), text_at: z.number() }).loose()
const reportPointer = z.object({ flagged: z.boolean(), note: z.string() }).loose()
const textAuthor = z.object({ author: z.string(), sum: z.string(), block: z.number(), from: z.number(), to: z.number() }).loose()
const toolResultPart = z.object({ kind: z.string(), length: z.number() }).loose()
const toolDenialNote = z.object({ rejection: z.string(), text: z.string() }).loose()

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
  dataFlowOn: z.boolean().optional(),
  toolLimits: toolLimits.optional(),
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
    input_transformations: z.array(inputTransformation).optional(),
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
  thinkingDurationMs: z.number().optional(),
  thinkingDisplay: z.string().optional(),
  apiBlockIndex: z.number().optional(),
  requestRef: z.string().optional(),
  requestedModel: z.string().optional(),
  promptCacheRequested: z.string().optional(),
  advisorModel: z.string().optional(),
  effort: z.string().optional(),
  perTurnEffort: z.string().optional(),
  madeBy: z.string().optional(),
  toolInputStreamMs: z.number().optional(),
  wireToolInputs: z.record(z.string(), z.record(z.string(), z.unknown())).optional(),
  staysIfReplyIsCut: z.boolean().optional(),
  serverClassifierRequest: z.string().optional(),
  wireIngestContext: z.record(z.string(), z.object({ cwd: z.string() }).loose()).optional(),
  apiError: z.string().optional(),
  apiErrorParams: apiErrorParams.optional(),
  quotaLimits: quotaLimits.optional(),
  apiErrorType: z.string().optional(),
  failedResponseHadNoToolCall: z.boolean().optional(),
  closesQuietTurn: z.boolean().optional(),
  supersedesLimitRefusals: z.array(z.string()).optional(),
  requestSessionId: z.string().optional(),
  monitorCallRenamed: z.boolean().optional(),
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
      producer: z.string().optional(),
      runId: z.string().optional(),
      body: z.string().optional(),
      name: z.string().optional(),
      handback: z.boolean().optional(),
      handbackReportText: z.string().optional(),
      handbackToolUseId: z.string().optional(),
      failure: z.object({ details: z.string(), message: z.string() }).loose().optional(),
      fromMode: z.string().optional(),
      msg_id: z.string().optional(),
      hopChain: z.array(z.string()).optional(),
      fullHopChain: z.array(z.string()).optional(),
      verifiedLocal: z.boolean().optional(),
      verifiedPeerPid: z.number().optional(),
      verifiedPeerProcStart: z.string().optional(),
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
  rowSource: z.string().optional(),
  turnOrigin: z.string().optional(),
  turnPromptId: z.string().optional(),
  turnPosition: turnPosition.optional(),
  turnCompanion: z.boolean().optional(),
  invokedSkill: invokedSkill.optional(),
  toolResultScreened: z.boolean().optional(),
  permissionDecision: permissionDecision.optional(),
  mcpCallNotReadOnly: z.string().optional(),
  sandboxed: z.boolean().optional(),
  executedInput: executedInput.optional(),
  sentAtMs: z.number().optional(),
  queueSkipAttachments: z.boolean().optional(),
  toolResultFileRefusal: toolResultFileRefusal.optional(),
  serverClassifierContext: serverClassifierContext.optional(),
  toolResultWriteKind: z.string().optional(),
  queueSkipSlashCommands: z.boolean().optional(),
  queueTranscriptOnly: z.boolean().optional(),
  notificationsRead: notificationsRead.optional(),
  toolResultRemedy: toolResultRemedy.optional(),
  usageLimitNote: z.string().optional(),
  summarizedTurnPromptUuids: z.array(z.string()).optional(),
  toolCallEnded: z.string().optional(),
  hookText: z.boolean().optional(),
  hookTextLead: z.string().optional(),
  toolResultParts: z.array(toolResultPart).optional(),
  ownNote: z.boolean().optional(),
  wakeupSource: z.string().optional(),
  scheduledTaskId: z.string().optional(),
  scheduledFireId: z.string().optional(),
  wakeupText: z.string().optional(),
  toolRefusal: toolRefusal.optional(),
  toolDenialBeforeRun: z.boolean().optional(),
  toolInputInvalid: z.boolean().optional(),
  ownNoteText: z.string().optional(),
  hookFeedback: hookFeedback.optional(),
  toolDenialAskedLater: z.boolean().optional(),
  toolDenialByPerson: z.boolean().optional(),
  reportPointer: reportPointer.optional(),
  toolResultForClaude: z.array(z.string()).optional(),
  toolResultTypedCommand: z.string().optional(),
  brief: z.string().optional(),
  joinedNoticeLengths: z.array(z.number()).optional(),
  joinedNoticeOwn: z.array(z.boolean()).optional(),
  joinedNoticeRunIds: z.array(z.string().nullable()).optional(),
  textAuthors: z.array(textAuthor).optional(),
  interruptedBySystem: z.boolean().optional(),
  userFeedback: z.string().optional(),
  feedbackTyped: z.boolean().optional(),
  holdsPersonsWords: z.boolean().optional(),
  toolDenialNote: toolDenialNote.optional(),
}).loose()
const attachment = z.object({
  ...entryBase,
  type: z.literal('attachment'),
  attachment: z.object({}).loose(),
  rendered: z.array(renderedContent).optional(),
  renderedRole: z.string().optional(),
  renderedBesideToolResult: z.boolean().optional(),
  renderedInHumanTurn: z.array(renderedContent).optional(),
  placement: z.string().optional(),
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
  failedHookErrorIndexes: z.array(z.number()).optional(),
  taskId: z.string().optional(),
  cron: z.string().optional(),
  prompt: z.string().optional(),
  taskKind: z.string().optional(),
  cronKind: z.string().optional(),
  commandRun: commandRun.optional(),
}).loose()
const mode = z.object({ type: z.literal('mode'), mode: z.string(), sessionId: z.string() })
const permissionMode = z.object({ type: z.literal('permission-mode'), permissionMode: z.string(), sessionId: z.string() })
const aiTitle = z.object({ type: z.literal('ai-title'), aiTitle: z.string(), sessionId: z.string() })
const agentName = z.object({ type: z.literal('agent-name'), agentName: z.string(), sessionId: z.string() })
const agentSetting = z.object({ type: z.literal('agent-setting'), agentSetting: z.string(), sessionId: z.string() })
const relocated = z.object({ type: z.literal('relocated'), relocatedCwd: z.string(), sessionId: z.string() })
const lastPrompt = z.object({ type: z.literal('last-prompt'), leafUuid: z.string(), sessionId: z.string(), lastPrompt: z.string().optional(), explicit: z.boolean().optional() })
const worktreeState = z.object({ type: z.literal('worktree-state'), worktreeSession: z.object({}).loose().nullable(), sessionId: z.string() })
const bridgeSession = z.object({ type: z.literal('bridge-session'), bridgeSessionId: z.string(), lastSequenceNum: z.number(), sessionId: z.string(), ownerAccountUuid: z.string().optional(), ownerOrganizationUuid: z.string().optional() })
const queueOperation = z.object({ type: z.literal('queue-operation'), operation: z.string(), sessionId: z.string(), timestamp: z.string(), content: z.unknown().optional(), reason: z.string().optional(), commandUuid: z.string().optional(), deliveryId: z.string().optional(), stoppedTaskId: z.string().optional() })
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
