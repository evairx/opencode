import { Effect } from "effect"
import { define } from "../internal"
import { ANTHROPIC_API_VERSION, ANTHROPIC_BASE_URL, getAnthropicModels } from "../../anthropic"
import { Integration } from "../../integration"
import { ModelV2 } from "../../model"
import { ProviderV2 } from "../../provider"

export const AnthropicPlugin = define({
  id: "anthropic",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.integration.transform((draft) => {
      draft.update("anthropic", (integration) => {
        integration.name = "Anthropic"
      })
      draft.method.update({
        integrationID: "anthropic",
        method: { type: "key", label: "Anthropic API key" },
      })
      draft.method.update({
        integrationID: "anthropic",
        method: { type: "env", names: ["ANTHROPIC_API_KEY"] },
      })
    })
    yield* ctx.catalog.transform(
      Effect.fn(function* (evt) {
        for (const item of evt.provider.list()) {
          if (item.provider.api.type !== "aisdk") continue
          if (item.provider.api.package !== "@ai-sdk/anthropic") continue
          evt.provider.update(item.provider.id, (provider) => {
            provider.request.headers["anthropic-beta"] =
              "interleaved-thinking-2025-05-14,fine-grained-tool-streaming-2025-05-14"
            provider.request.headers["anthropic-version"] = ANTHROPIC_API_VERSION
          })
        }
      }),
    )
    yield* ctx.catalog.transform((catalog) => {
      const providerID = ProviderV2.ID.make("anthropic")
      const models = getAnthropicModels()
      const known = new Set(models.map((model) => model.id))
      for (const model of catalog.provider.get(providerID)?.models.keys() ?? []) {
        if (!known.has(model)) catalog.model.remove(providerID, model)
      }
      catalog.provider.update(providerID, (provider) => {
        provider.name = "Anthropic"
        provider.integrationID = Integration.ID.make("anthropic")
        provider.api = {
          type: "aisdk",
          package: "@ai-sdk/anthropic",
          url: ANTHROPIC_BASE_URL,
        }
        provider.request.headers["anthropic-beta"] =
          "interleaved-thinking-2025-05-14,fine-grained-tool-streaming-2025-05-14"
        provider.request.headers["anthropic-version"] = ANTHROPIC_API_VERSION
      })
      for (const def of models) {
        const modelID = ModelV2.ID.make(def.id)
        catalog.model.update(providerID, modelID, (model) => {
          model.name = def.name
          model.family = ModelV2.Family.make(def.family)
          model.api = {
            id: def.id,
            type: "aisdk",
            package: "@ai-sdk/anthropic",
            url: ANTHROPIC_BASE_URL,
            settings: {},
          }
          model.capabilities = {
            tools: true,
            input: ["text", "image", "pdf"],
            output: ["text"],
          }
          model.cost = [{ input: def.price.input, output: def.price.output, cache: { read: 0, write: 0 } }]
          model.limit = { context: def.context, input: def.input, output: def.output }
          model.request.body.thinking = { type: "adaptive" }
          model.request.body.effort = "high"
          model.status = "active"
          model.enabled = true
          model.variants = def.variants.map((effort) => ({
            id: ModelV2.VariantID.make(effort),
            headers: {},
            body: {
              thinking: { type: "adaptive" },
              effort,
            },
          }))
        })
      }
    })
    yield* ctx.aisdk.sdk(
      Effect.fn(function* (evt) {
        if (evt.package !== "@ai-sdk/anthropic") return
        const mod = yield* Effect.promise(() => import("@ai-sdk/anthropic"))
        evt.sdk = mod.createAnthropic(evt.options)
      }),
    )
  }),
})
