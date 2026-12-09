import { describe, it, expect, vi } from "vitest";

vi.mock("../utils/loader.js", () => ({
  config: { validators: new Map(), examples: new Map() },
}));

const { DocGenField } = await import("../entities/field.js");
type Field = import("../types.js").Field;

function bigIntField(overrides: Partial<Field> = {}): Field {
  return {
    name: "dataBytes",
    dbName: "data_bytes",
    kind: "scalar",
    isList: false,
    isRequired: true,
    isUnique: false,
    isId: false,
    isReadOnly: false,
    hasDefaultValue: false,
    type: "BigInt",
    isGenerated: false,
    isUpdatedAt: false,
    nativeType: null,
    ...overrides,
  };
}

describe("DocGenField — BigInt travels as a decimal string (regression: type 'bigint' broke tsc)", () => {
  it("dto: string with int64 format, digit pattern and @Matches, never 'bigint' or @IsNumber", () => {
    const out = new DocGenField(bigIntField(), "dto").build();

    expect(out).toContain("type: 'string'");
    expect(out).toContain("format: 'int64'");
    expect(out).toContain("pattern: '^-?\\\\d+$'");
    expect(out).toContain("@Matches(/^-?\\d+$/)");
    expect(out).toContain("dataBytes!: string;");
    expect(out).not.toContain("'bigint'");
    expect(out).not.toContain("@IsNumber");
  });

  it("dto BigInt[]: @Matches keeps the pattern and validates each item", () => {
    const out = new DocGenField(bigIntField({ isList: true }), "dto").build();

    expect(out).toContain("@Matches(/^-?\\d+$/, { each: true })");
    expect(out).toContain("dataBytes!: string[];");
  });

  it("res: string with int64 format and @Expose only", () => {
    const out = new DocGenField(bigIntField(), "res").build();

    expect(out).toContain("type: 'string'");
    expect(out).toContain("format: 'int64'");
    expect(out).toContain("@Expose()");
    expect(out).toContain("dataBytes!: string;");
    expect(out).not.toContain("@Matches");
  });
});
