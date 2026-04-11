import type { Messages } from "@/lib/i18n/dictionaries"

export function translate(messages: Messages, key: string): string {
  const parts = key.split(".")
  let current: unknown = messages as unknown as Record<string, unknown>
  for (const part of parts) {
    if (current !== null && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part]
    } else {
      return key
    }
  }
  return typeof current === "string" ? current : key
}
