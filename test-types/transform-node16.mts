import type {CodeKeywordDefinition, Plugin} from "ajv"
import transformDef from "../dist/definitions/transform.js"
import transformKeyword from "../dist/keywords/transform.js"

const def: CodeKeywordDefinition = transformDef()
const trimmed: string = transformDef.transform.trim("  abc  ")
const lower: string = transformDef.transform.toLowerCase("Abc")
const enumCased: string = transformDef.transform.toEnumCase("ph", {hash: {ph: "pH"}})

// @ts-expect-error CommonJS export does not define a .default property
const missingDefault = transformDef.default

const plugin: Plugin<undefined> = transformKeyword
const applyTransform: (ajv: Parameters<Plugin<undefined>>[0]) => ReturnType<Plugin<undefined>> =
  transformKeyword
const apply = (ajv: Parameters<Plugin<undefined>>[0]): ReturnType<Plugin<undefined>> =>
  transformKeyword(ajv)

export {def, trimmed, lower, enumCased, missingDefault, plugin, applyTransform, apply}
