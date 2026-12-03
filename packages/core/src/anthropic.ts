export interface AnthropicModel {
  id: string
  name: string
  family: string
  context: number
  input: number
  output: number
  price: {
    input: number
    output: number
  }
  variants: readonly string[]
}

export const ANTHROPIC_API_VERSION = "2026-10-21"
export const ANTHROPIC_BASE_URL = "https://api.anthropic.com"

const EFFORTS = ["low", "medium", "high", "max"] as const

export const ANTHROPIC_MODELS: readonly AnthropicModel[] = [
  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    family: "claude-fable",
    context: 265_000,
    input: 265_000,
    output: 128_000,
    price: { input: 8, output: 40 },
    variants: EFFORTS,
  },
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    family: "claude-opus",
    context: 265_000,
    input: 265_000,
    output: 128_000,
    price: { input: 4, output: 20 },
    variants: EFFORTS,
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    family: "claude-sonnet",
    context: 265_000,
    input: 265_000,
    output: 128_000,
    price: { input: 2, output: 10 },
    variants: EFFORTS,
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    family: "claude-haiku",
    context: 100_000,
    input: 100_000,
    output: 128_000,
    price: { input: 0.1, output: 0.5 },
    variants: EFFORTS,
  },
]

export function getAnthropicModels() {
  return ANTHROPIC_MODELS
}
