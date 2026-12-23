import type {DefinitionOptions} from "./_types"
import type {SchemaObject, KeywordCxt, Name} from "ajv"
import {_} from "ajv/dist/compile/codegen"
import {useFunc} from "ajv/dist/compile/util"

const META_SCHEMA_ID = "http://json-schema.org/schema"

export function metaSchemaRef({defaultMeta}: DefinitionOptions = {}): SchemaObject {
  return defaultMeta === false ? {} : {$ref: defaultMeta || META_SCHEMA_ID}
}

export function usePattern(
  {gen, it: {opts}}: KeywordCxt,
  pattern: string,
  flags = opts.unicodeRegExp ? "u" : ""
): Name {
  const {regExp} = opts.code
  const rx = regExp(pattern, flags)
  const regExpCode = regExp.code === "new RegExp" ? _`new RegExp` : useFunc(gen, regExp)
  return gen.scopeValue("pattern", {
    key: rx.toString(),
    ref: rx,
    code: _`${regExpCode}(${pattern}, ${flags})`,
  })
}
