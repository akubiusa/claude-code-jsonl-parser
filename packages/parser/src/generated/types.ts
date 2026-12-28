/**
 * Type definitions of the Claude Code JSONL entries.
 *
 * This file is maintained by hand.
 * claude-code-jsonl-generator emits `types.generated.ts` for a corpus; diff that output against this file and merge intentionally.
 * Content blocks and message shapes are curated by hand, so never overwrite them wholesale.
 */

// ---------------------------------------------------------------------------
// Discriminator tag
// ---------------------------------------------------------------------------

/** Internal discriminator added by the parser. Separate from the `type` field. */
export type ParsedKind = 'known' | 'unknown' | 'error'

// ---------------------------------------------------------------------------
// Common base (fields shared by the full-metadata entries)
// ---------------------------------------------------------------------------

/** Required metadata shared by assistant / user / attachment / system. */
export interface EntryBase {
  cwd: string
  entrypoint: string
  gitBranch: string
  isSidechain: boolean
  parentUuid: string | null
  sessionId: string
  timestamp: string
  userType: string
  uuid: string
  version: string
  /** Optional sidechain / sub-agent related fields (as observed) */
  agentId?: string
  agentName?: string
  teamName?: string
  slug?: string
  sessionKind?: string
  session_id?: string
  dataFlowOn?: boolean
  toolLimits?: ToolLimits
}

// ---------------------------------------------------------------------------
// Nested objects of entry fields
// ---------------------------------------------------------------------------

/** `toolLimits`: tools offered to or withheld from the session. */
export interface ToolLimits {
  tools?: string[]
  disallowedTools?: string[]
}

/** `apiErrorParams.rate_limit_info`. */
export interface RateLimitInfo {
  status: string
  rateLimitType: string
  overageStatus: string
  overageDisabledReason: string
  isUsingOverage: boolean
  resetsAt: number
}

/** `assistant.quotaLimits`. */
export interface QuotaLimits extends RateLimitInfo {
  unifiedRateLimitFallbackAvailable: boolean
  upgradePaths?: string[]
  lowPriorityOffer?: string
  lowPriorityMaxWaitSeconds?: number
  lowPriorityRetryAfterSeconds?: number
}

/** `assistant.apiErrorParams`. */
export interface ApiErrorParams {
  plan_limit_line?: string
  rate_limit_info: RateLimitInfo
}

/** Element of `assistant.message.input_transformations`. */
export interface InputTransformation {
  path: string
  reason: string
  type: string
}

/** Element of `attachment.rendered` / `attachment.renderedInHumanTurn`. */
export interface RenderedContent {
  content: string
}

/** `system.commandRun`. */
export interface CommandRun {
  command: string
  args: string
}

/** `user.turnPosition`. */
export interface TurnPosition {
  turnIndex: number
  promptIndex: number
}

/** `user.invokedSkill`. */
export interface InvokedSkill {
  name: string
  path: string
}

/** `user.permissionDecision`. */
export interface PermissionDecision {
  decision: string
  source: string
  reasonType?: string
  reasonCode?: string
  ruleSource?: string
  grantScope?: string
  circuitBreaker?: string
  classifierCategory?: string
  hookFraming?: { lead: string }
  textBesideOwnRows?: boolean
}

/** `user.executedInput`. */
export interface ExecutedInput {
  sources: string[]
}

/** `user.serverClassifierContext`. */
export interface ServerClassifierContext {
  request: string
  context: {
    live_cwd: string
    platform: string
    git_state: Record<string, unknown>
  }
}

/** `user.toolResultFileRefusal`. */
export interface ToolResultFileRefusal {
  reason: string
  matches?: number
}

/** `user.notificationsRead`. */
export interface NotificationsRead {
  session: string
  link: string
  messages: unknown[]
  onlyAutomated?: boolean
}

/** `user.toolResultRemedy`. */
export interface ToolResultRemedy {
  kind: string
  long_sleep?: boolean
  removal_risk?: string
  tool?: string
}

/** `user.toolRefusal`. */
export interface ToolRefusal {
  advice?: string
  lead?: string
  only_names_call?: boolean
}

/** `user.hookFeedback`. */
export interface HookFeedback {
  event: string
  text_at: number
}

/** `user.reportPointer`. */
export interface ReportPointer {
  flagged: boolean
  note: string
}

/** Element of `user.textAuthors`. */
export interface TextAuthor {
  author: string
  sum: string
  block: number
  from: number
  to: number
}

/** Element of `user.toolResultParts`. */
export interface ToolResultPart {
  kind: string
  length: number
}

/** `user.toolDenialNote`. */
export interface ToolDenialNote {
  rejection: string
  text: string
}

// ---------------------------------------------------------------------------
// Full-metadata entries
// ---------------------------------------------------------------------------

/** `type: "assistant"`: assistant response (wraps an Anthropic API message). */
export interface AssistantEntry extends EntryBase {
  _kind: 'known'
  type: 'assistant'
  message: AssistantMessage
  requestId?: string
  isApiErrorMessage?: boolean
  apiErrorStatus?: number
  error?: unknown
  attributionAgent?: string
  attributionSkill?: string
  attributionPlugin?: string
  attributionMcpServer?: string
  attributionMcpTool?: string
  thinkingDurationMs?: number
  thinkingDisplay?: string
  apiBlockIndex?: number
  requestRef?: string
  requestedModel?: string
  promptCacheRequested?: string
  advisorModel?: string
  effort?: string
  perTurnEffort?: string
  madeBy?: string
  toolInputStreamMs?: number
  /** Keyed by tool use id. */
  wireToolInputs?: Record<string, Record<string, unknown>>
  staysIfReplyIsCut?: boolean
  serverClassifierRequest?: string
  /** Keyed by tool use id. */
  wireIngestContext?: Record<string, { cwd: string }>
  apiError?: string
  apiErrorParams?: ApiErrorParams
  quotaLimits?: QuotaLimits
  apiErrorType?: string
  failedResponseHadNoToolCall?: boolean
  closesQuietTurn?: boolean
  supersedesLimitRefusals?: string[]
  requestSessionId?: string
  monitorCallRenamed?: boolean
}

/** `user.origin`: kind of origin and accompanying information. */
export interface UserOrigin {
  kind: string
  from?: string
  senderTaskId?: string
  producer?: string
  runId?: string
  body?: string
  name?: string
  handback?: boolean
  handbackReportText?: string
  handbackToolUseId?: string
  failure?: { details: string; message: string }
  fromMode?: string
  msg_id?: string
  hopChain?: string[]
  fullHopChain?: string[]
  verifiedLocal?: boolean
  verifiedPeerPid?: number
  verifiedPeerProcStart?: string
}

/** `type: "user"`: wraps user input / tool results. */
export interface UserEntry extends EntryBase {
  _kind: 'known'
  type: 'user'
  message: UserMessage
  isMeta?: boolean
  promptId?: string
  promptSource?: string
  origin?: UserOrigin
  permissionMode?: string
  queuePriority?: string
  planContent?: string
  interruptedMessageId?: string
  isCompactSummary?: boolean
  isVisibleInTranscriptOnly?: boolean
  mcpMeta?: unknown
  sourceToolUseID?: string
  sourceToolAssistantUUID?: string
  toolUseResult?: unknown
  toolDenialKind?: string
  toolEndsTurn?: boolean
  rowSource?: string
  turnOrigin?: string
  turnPromptId?: string
  turnPosition?: TurnPosition
  turnCompanion?: boolean
  invokedSkill?: InvokedSkill
  toolResultScreened?: boolean
  permissionDecision?: PermissionDecision
  mcpCallNotReadOnly?: string
  sandboxed?: boolean
  executedInput?: ExecutedInput
  sentAtMs?: number
  queueSkipAttachments?: boolean
  toolResultFileRefusal?: ToolResultFileRefusal
  serverClassifierContext?: ServerClassifierContext
  toolResultWriteKind?: string
  queueSkipSlashCommands?: boolean
  queueTranscriptOnly?: boolean
  notificationsRead?: NotificationsRead
  toolResultRemedy?: ToolResultRemedy
  usageLimitNote?: string
  summarizedTurnPromptUuids?: string[]
  toolCallEnded?: string
  hookText?: boolean
  hookTextLead?: string
  toolResultParts?: ToolResultPart[]
  ownNote?: boolean
  wakeupSource?: string
  scheduledTaskId?: string
  scheduledFireId?: string
  wakeupText?: string
  toolRefusal?: ToolRefusal
  toolDenialBeforeRun?: boolean
  toolInputInvalid?: boolean
  ownNoteText?: string
  hookFeedback?: HookFeedback
  toolDenialAskedLater?: boolean
  toolDenialByPerson?: boolean
  reportPointer?: ReportPointer
  toolResultForClaude?: string[]
  toolResultTypedCommand?: string
  brief?: string
  joinedNoticeLengths?: number[]
  joinedNoticeOwn?: boolean[]
  joinedNoticeRunIds?: (string | null)[]
  textAuthors?: TextAuthor[]
  interruptedBySystem?: boolean
  userFeedback?: string
  feedbackTyped?: boolean
  holdsPersonsWords?: boolean
  toolDenialNote?: ToolDenialNote
}

/** `type: "attachment"`: attached data. */
export interface AttachmentEntry extends EntryBase {
  _kind: 'known'
  type: 'attachment'
  attachment: Record<string, unknown>
  rendered?: RenderedContent[]
  renderedRole?: string
  renderedBesideToolResult?: boolean
  renderedInHumanTurn?: RenderedContent[]
  placement?: string
}

/** `type: "system"`: system event (refined by `subtype`). */
export interface SystemEntry extends EntryBase {
  _kind: 'known'
  type: 'system'
  subtype: string
  isMeta?: boolean
  level?: string
  content?: unknown
  logicalParentUuid?: string
  compactMetadata?: unknown
  durationMs?: number
  messageCount?: number
  pendingBackgroundAgentCount?: number
  pendingWorkflowCount?: number
  toolUseID?: string
  stopReason?: string
  preventedContinuation?: boolean
  hasOutput?: boolean
  hookCount?: number
  hookErrors?: unknown
  hookInfos?: unknown
  hookAdditionalContext?: unknown
  error?: unknown
  maxRetries?: number
  retryAttempt?: number
  retryInMs?: number
  failedHookErrorIndexes?: number[]
  taskId?: string
  cron?: string
  prompt?: string
  taskKind?: string
  cronKind?: string
  commandRun?: CommandRun
}

// ---------------------------------------------------------------------------
// Lightweight entries keyed by sessionId
// ---------------------------------------------------------------------------

/** `type: "mode"`。 */
export interface ModeEntry {
  _kind: 'known'
  type: 'mode'
  mode: string
  sessionId: string
}

/** `type: "permission-mode"`。 */
export interface PermissionModeEntry {
  _kind: 'known'
  type: 'permission-mode'
  permissionMode: string
  sessionId: string
}

/** `type: "ai-title"`。 */
export interface AiTitleEntry {
  _kind: 'known'
  type: 'ai-title'
  aiTitle: string
  sessionId: string
}

/** `type: "agent-name"`。 */
export interface AgentNameEntry {
  _kind: 'known'
  type: 'agent-name'
  agentName: string
  sessionId: string
}

/** `type: "agent-setting"`: `agentSetting` is a string. */
export interface AgentSettingEntry {
  _kind: 'known'
  type: 'agent-setting'
  agentSetting: string
  sessionId: string
}

/** `type: "relocated"`。 */
export interface RelocatedEntry {
  _kind: 'known'
  type: 'relocated'
  relocatedCwd: string
  sessionId: string
}

/** `type: "last-prompt"`: `lastPrompt` is optional. */
export interface LastPromptEntry {
  _kind: 'known'
  type: 'last-prompt'
  leafUuid: string
  sessionId: string
  lastPrompt?: string
  explicit?: boolean
}

/** `type: "worktree-state"`: `worktreeSession` is an object or null. */
export interface WorktreeStateEntry {
  _kind: 'known'
  type: 'worktree-state'
  worktreeSession: Record<string, unknown> | null
  sessionId: string
}

/** `type: "bridge-session"`。 */
export interface BridgeSessionEntry {
  _kind: 'known'
  type: 'bridge-session'
  bridgeSessionId: string
  lastSequenceNum: number
  sessionId: string
  ownerAccountUuid?: string
  ownerOrganizationUuid?: string
}

/** `type: "queue-operation"`: `content` is optional. */
export interface QueueOperationEntry {
  _kind: 'known'
  type: 'queue-operation'
  operation: string
  sessionId: string
  timestamp: string
  content?: unknown
  reason?: string
  commandUuid?: string
  deliveryId?: string
  stoppedTaskId?: string
}

/** `type: "pr-link"`。 */
export interface PrLinkEntry {
  _kind: 'known'
  type: 'pr-link'
  prNumber: number
  prRepository: string
  prUrl: string
  sessionId: string
  timestamp: string
}

/** `type: "frame-link"`。 */
export interface FrameLinkEntry {
  _kind: 'known'
  type: 'frame-link'
  frameUrl: string
  path: string
  sessionId: string
  timestamp: string
}

/** `type: "file-history-snapshot"`: has no sessionId. */
export interface FileHistorySnapshotEntry {
  _kind: 'known'
  type: 'file-history-snapshot'
  isSnapshotUpdate: boolean
  messageId: string
  snapshot: Record<string, unknown>
}

/** `type: "started"`: comes from the workflow journal. Has no sessionId. */
export interface StartedEntry {
  _kind: 'known'
  type: 'started'
  key: string
  agentId: string
}

/** `type: "result"`: comes from the workflow journal. `result` has an arbitrary shape. */
export interface ResultEntry {
  _kind: 'known'
  type: 'result'
  key: string
  agentId: string
  result: unknown
}

/** `type: "cost-state"`. */
export interface CostStateEntry {
  _kind: 'known'
  type: 'cost-state'
  sessionId: string
  totalCostUSD: number
  totalAPIDuration: number
  totalAPIDurationWithoutRetries: number
  totalToolDuration: number
  totalLinesAdded: number
  totalLinesRemoved: number
  totalDuration: number
  startTime: number
  modelUsage: Record<string, unknown>
  hasUnknownModelCost: boolean
}

/** `type: "atis-latch"`. */
export interface AtisLatchEntry {
  _kind: 'known'
  type: 'atis-latch'
  atis: string
  sessionId: string
}

/** `type: "session-owner"`. */
export interface SessionOwnerEntry {
  _kind: 'known'
  type: 'session-owner'
  accountUuid: string
  organizationUuid: string
  via?: string
  sessionId: string
}

/** `type: "call-started"`. */
export interface CallStartedEntry {
  _kind: 'known'
  type: 'call-started'
  sessionId: string
  timestamp: string
  toolUseId: string
  name: string
  input: Record<string, unknown>
  promptUuid: string
  lastRowUuid: string
}

/** `type: "data-flow-records"`. */
export interface DataFlowRecordsEntry {
  _kind: 'known'
  type: 'data-flow-records'
  v: number
  sessionId: string
  records: unknown[]
  snapshot?: boolean
  agentId?: string
}

/** `type: "data-flow-incomplete"`. */
export interface DataFlowIncompleteEntry {
  _kind: 'known'
  type: 'data-flow-incomplete'
  v: number
  sessionId: string
  codes: unknown[]
  agentId?: string
}

/** `type: "tools-used"`. */
export interface ToolsUsedEntry {
  _kind: 'known'
  type: 'tools-used'
  tools: unknown[]
  sessionId: string
}

/** `type: "file-history-delta"`. */
export interface FileHistoryDeltaEntry {
  _kind: 'known'
  type: 'file-history-delta'
  messageId: string
  snapshotMessageId: string
  trackingPath: string
  backup: Record<string, unknown>
  timestamp: string
}

/** `type: "fork-context-ref"`. */
export interface ForkContextRefEntry {
  _kind: 'known'
  type: 'fork-context-ref'
  agentId: string
  parentSessionId: string
  parentLastUuid: string
  contextLength: number
}

/** `type: "derived-from"`. */
export interface DerivedFromEntry {
  _kind: 'known'
  type: 'derived-from'
  v: number
  sessionId: string
  sessions: unknown[]
}

/** `type: "continued-in"`. */
export interface ContinuedInEntry {
  _kind: 'known'
  type: 'continued-in'
  timestamp: string
  sessionId: string
  continuedInSessionId: string
}

/** `type: "declined-call"`. */
export interface DeclinedCallEntry {
  _kind: 'known'
  type: 'declined-call'
  sessionId: string
  call: Record<string, unknown>
}

/** `type: "artifact-autoreact-ledger"`. */
export interface ArtifactAutoreactLedgerEntry {
  _kind: 'known'
  type: 'artifact-autoreact-ledger'
  v: number
  sessionId: string
  accountUuid: string
  artifacts: Record<string, unknown>
}

// ---------------------------------------------------------------------------
// API request records (object and array fields are typed shallowly)
// ---------------------------------------------------------------------------

/** `type: "api-request"`. */
export interface ApiRequestEntry {
  _kind: 'known'
  type: 'api-request'
  sessionId: string
  id: string
  timestamp: string
  version: string
  querySource: string
  shapeHash: string
  requestDigest: string
  params: Record<string, unknown>
  thread: Record<string, unknown>
  echoWireToolInputs: boolean
  keep: number
  tail: unknown[]
  cacheControl: unknown[]
  account?: string
  base?: string
  agentId?: string
}

/** `type: "api-request-blob"`. */
export interface ApiRequestBlobEntry {
  _kind: 'known'
  type: 'api-request-blob'
  sessionId: string
  hash: string
  message: Record<string, unknown>
  agentId?: string
}

/** `type: "api-request-shape"`. */
export interface ApiRequestShapeEntry {
  _kind: 'known'
  type: 'api-request-shape'
  sessionId: string
  shapeHash: string
  timestamp: string
  version: string
  shape: Record<string, unknown>
  agentId?: string
}

/** `type: "api-request-route"`. */
export interface ApiRequestRouteEntry {
  _kind: 'known'
  type: 'api-request-route'
  sessionId: string
  provider: string
  credential: string
}

// ---------------------------------------------------------------------------
// KnownEntry union / fallbacks / ParsedLine
// ---------------------------------------------------------------------------

/** All entries of known types. */
export type KnownEntry =
  | AssistantEntry
  | UserEntry
  | AttachmentEntry
  | SystemEntry
  | ModeEntry
  | PermissionModeEntry
  | AiTitleEntry
  | AgentNameEntry
  | AgentSettingEntry
  | RelocatedEntry
  | LastPromptEntry
  | WorktreeStateEntry
  | BridgeSessionEntry
  | QueueOperationEntry
  | PrLinkEntry
  | FrameLinkEntry
  | FileHistorySnapshotEntry
  | StartedEntry
  | ResultEntry
  | ApiRequestEntry
  | ApiRequestBlobEntry
  | ApiRequestShapeEntry
  | ApiRequestRouteEntry
  | CostStateEntry
  | AtisLatchEntry
  | SessionOwnerEntry
  | CallStartedEntry
  | DataFlowRecordsEntry
  | DataFlowIncompleteEntry
  | ToolsUsedEntry
  | FileHistoryDeltaEntry
  | ForkContextRefEntry
  | DerivedFromEntry
  | ContinuedInEntry
  | DeclinedCallEntry
  | ArtifactAutoreactLedgerEntry

/** A line with an unknown type, or a known type whose shape did not match. Keeps the raw JSON. */
export interface UnknownEntry {
  _kind: 'unknown'
  lineNumber: number
  raw: unknown
  /** The type value when a guard exists for it but the shape did not match. `undefined` for an unknown type. */
  typeHint?: string
  /** When `typeHint` is set, a diagnostic message naming the fields that caused the mismatch. */
  reason?: string
}

/** A line with a JSON syntax error. */
export interface LineParseError {
  _kind: 'error'
  lineNumber: number
  rawLine: string
  message: string
}

/** Parse result of one line. */
export type ParsedLine = KnownEntry | UnknownEntry | LineParseError

// ---------------------------------------------------------------------------
// Content blocks (inside assistant / user messages)
// ---------------------------------------------------------------------------

/** `{ type: "text", text }`。 */
export interface TextBlock {
  _kind: 'known'
  type: 'text'
  text: string
  citations?: unknown
}

/** `{ type: "thinking", thinking, signature }`。 */
export interface ThinkingBlock {
  _kind: 'known'
  type: 'thinking'
  thinking: string
  signature: string
}

/** `{ type: "tool_use", id, name, input, caller? }`。 */
export interface ToolUseBlock {
  _kind: 'known'
  type: 'tool_use'
  id: string
  name: string
  input: unknown
  caller?: unknown
}

/** `{ type: "image", source }` inside a tool_result. */
export interface ImageBlock {
  _kind: 'known'
  type: 'image'
  source: {
    type: string
    media_type: string
    data: string
  }
}

/** `{ type: "document", source }` inside a tool_result. */
export interface DocumentBlock {
  _kind: 'known'
  type: 'document'
  source: {
    type: string
    media_type: string
    data: string
  }
}

/** `{ type: "tool_reference", tool_name }` inside a tool_result. */
export interface ToolReferenceBlock {
  _kind: 'known'
  type: 'tool_reference'
  tool_name: string
}

/** Union of the elements of a tool_result content array. */
export type ToolResultContentBlock =
  | TextBlock
  | ImageBlock
  | DocumentBlock
  | ToolReferenceBlock
  | UnknownContentBlock

/** `{ type: "tool_result", tool_use_id, content, is_error? }`。 */
export interface ToolResultBlock {
  _kind: 'known'
  type: 'tool_result'
  tool_use_id: string
  content: string | ToolResultContentBlock[]
  is_error?: boolean
}

/**
 * Partial fallback for a content block that matches no known shape.
 * `_kind` is the same discriminator as on known blocks: check it for `'unknown'`
 * first, and the known side can then be narrowed safely with `.type`
 * (e.g. `if (block._kind === 'unknown') {...} else if (block.type === 'text') {...}`).
 */
export interface UnknownContentBlock {
  _kind: 'unknown'
  raw: unknown
}

/** Union of the elements of assistant `message.content[]`. */
export type AssistantContentBlock =
  | TextBlock
  | ThinkingBlock
  | ToolUseBlock
  | UnknownContentBlock

/** Union of the elements of user `message.content[]` (when content is an array). */
export type UserContentBlock = TextBlock | ToolResultBlock | UnknownContentBlock

// ---------------------------------------------------------------------------
// Message bodies
// ---------------------------------------------------------------------------

/** The Anthropic API message of an assistant entry. */
export interface AssistantMessage {
  id: string
  type: string
  role: string
  model: string
  content: AssistantContentBlock[]
  stop_reason: string | null
  stop_sequence: string | null
  stop_details: unknown
  usage: unknown
  diagnostics?: unknown
  container?: unknown
  context_management?: unknown
  input_transformations?: InputTransformation[]
}

/** User message. `content` is a string or an array. */
export interface UserMessage {
  role: string
  content: string | UserContentBlock[]
}
