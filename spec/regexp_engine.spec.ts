import Ajv from "ajv"
import type {ValidateFunction} from "ajv"
import type {RegExpEngine} from "ajv/dist/types"
import standaloneCode from "ajv/dist/standalone"
import {runInNewContext} from "vm"
import ajvKeywordsPlugin from "../dist"
import chai from "chai"
chai.should()

interface RegExpStub extends RegExpEngine {
  calls: [string, string][]
}

describe('option "code.regExp"', () => {
  const schema = {
    type: "object",
    properties: {
      foo: {type: "string", regexp: "/foo/i"},
      bar: {type: "string", regexp: {pattern: "bar", flags: "i"}},
    },
    patternRequired: ["f.*o"],
  }

  const calls = [
    ["foo", "i"],
    ["bar", "i"],
    ["f.*o", "u"],
  ]

  it("should build patterns with the engine", () => {
    const regExp = getRegExpStub()
    const ajv = ajvKeywordsPlugin(new Ajv({code: {regExp}}))
    const validate = ajv.compile(schema)
    regExp.calls.should.have.deep.members(calls)
    testValidate(validate)
  })

  it("should build patterns with the engine in standalone code", () => {
    const ajv = ajvKeywordsPlugin(new Ajv({code: {regExp: getRegExpStub(), source: true}}))
    const regExp = getRegExpStub()
    const validate = requireStandalone(standaloneCode(ajv, ajv.compile(schema)), regExp)
    regExp.calls.should.have.deep.members(calls)
    testValidate(validate)
  })

  it("should pass the flags of option unicodeRegExp to the engine", () => {
    const regExp = getRegExpStub()
    const ajv = ajvKeywordsPlugin(new Ajv({unicodeRegExp: false, code: {regExp}}))
    ajv.compile(schema)
    regExp.calls.should.have.deep.members([
      ["foo", "i"],
      ["bar", "i"],
      ["f.*o", ""],
    ])
  })

  function testValidate(validate: ValidateFunction): void {
    validate({foo: "Food", bar: "Barmen"}).should.equal(true)
    validate({foo: "fog", bar: "Barmen"}).should.equal(false)
    validate({bar: "Barmen"}).should.equal(false)
  }
})

function getRegExpStub(): RegExpStub {
  const calls: [string, string][] = []
  const regExp = (pattern: string, flags: string): RegExp => {
    calls.push([pattern, flags])
    return new RegExp(pattern, flags)
  }
  return Object.assign(regExp, {code: 'require("regexp-stub")', calls})
}

function requireStandalone(code: string, regExp: RegExpStub): ValidateFunction {
  const sandbox = {module: {exports: {}}, require: (): RegExpStub => regExp}
  runInNewContext(code, sandbox)
  return sandbox.module.exports as ValidateFunction
}
