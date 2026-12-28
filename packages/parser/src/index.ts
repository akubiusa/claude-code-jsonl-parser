/**
 * claude-code-jsonl-parser: type-safe parser for Claude Code JSONL conversation logs.
 *
 * @example
 * ```ts
 * import { parseJsonlFile } from 'claude-code-jsonl-parser'
 *
 * const result = await parseJsonlFile('/path/to/session.jsonl')
 * if (result.isOk) {
 *   for (const line of result.value) {
 *     if (line._kind === 'known' && line.type === 'assistant') {
 *       console.log(line.message.content)
 *     }
 *   }
 * }
 * ```
 */

// Parse API
export {
  parseJsonl,
  parseJsonlLines,
  parseJsonlFile,
  parseJsonlFileStream,
} from './parse'
export { readJsonlRawLines } from './read-lines'

// Result primitives
export { ok, err, ResultAsync } from './result'
export type { Result, OkResult, ErrResult } from './result'

// Error type
export { fileReadError } from './errors'
export type { FileReadError } from './errors'

// Data model
export type {
  ParsedLine, ParsedKind, KnownEntry, UnknownEntry, LineParseError,
  EntryBase, AssistantEntry, UserEntry, AttachmentEntry, SystemEntry,
  ModeEntry, PermissionModeEntry, AiTitleEntry, AgentNameEntry,
  AgentSettingEntry, RelocatedEntry, LastPromptEntry, WorktreeStateEntry,
  BridgeSessionEntry, QueueOperationEntry, PrLinkEntry, FrameLinkEntry,
  FileHistorySnapshotEntry, StartedEntry, ResultEntry,
  ApiRequestEntry, ApiRequestBlobEntry, ApiRequestShapeEntry,
  ApiRequestRouteEntry,
  CostStateEntry,
  AtisLatchEntry,
  SessionOwnerEntry,
  CallStartedEntry,
  DataFlowRecordsEntry,
  DataFlowIncompleteEntry,
  ToolsUsedEntry,
  FileHistoryDeltaEntry,
  ForkContextRefEntry,
  DerivedFromEntry,
  ContinuedInEntry,
  DeclinedCallEntry,
  ArtifactAutoreactLedgerEntry,
  AssistantMessage, UserMessage,
  AssistantContentBlock, UserContentBlock, ToolResultContentBlock,
  TextBlock, ThinkingBlock, ToolUseBlock, ToolResultBlock,
  ImageBlock, ToolReferenceBlock, UnknownContentBlock,
  ToolLimits,
  RateLimitInfo,
  QuotaLimits,
  ApiErrorParams,
  InputTransformation,
  RenderedContent,
  CommandRun,
  TurnPosition,
  InvokedSkill,
  PermissionDecision,
  ExecutedInput,
  ServerClassifierContext,
  ToolResultFileRefusal,
  NotificationsRead,
  ToolResultRemedy,
  ToolRefusal,
  HookFeedback,
  ReportPointer,
  TextAuthor,
  ToolResultPart,
  ToolDenialNote,
  UserOrigin,
  DocumentBlock,
} from './generated/types'

// Type guards (advanced: reusable in custom pipelines)
export {
  guards, guardByType, KNOWN_TYPES,
  normalizeAssistantContent, normalizeUserContent,
} from './generated/guards'
export type { GuardResult } from './generated/guards'
