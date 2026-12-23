import { describe, expect, it } from "vitest";
import { formatJson, minifyJson, validateJson } from "../src/parser/jsonDoctor";

describe("JSON Doctor parser", () => {
  it("validates valid JSON and computes stats", () => {
    const res = validateJson('{"b": 2, "a": {"nested": [1, 2, 3]}}');
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.stats.keys).toBe(3);
      expect(res.stats.maxDepth).toBe(3);
      expect(res.stats.rootType).toContain("object");
    }
  });

  it("formats JSON with 2 spaces and optional key sorting", () => {
    const res = formatJson('{"z":1,"a":2}', { indent: 2, sortKeys: true });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.output).toBe('{\n  "a": 2,\n  "z": 1\n}');
    }
  });

  it("minifies JSON accurately", () => {
    const res = minifyJson('{\n  "hello": "world",\n  "count": 42\n}');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.output).toBe('{"hello":"world","count":42}');
    }
  });

  it("reports line, column, and hint for trailing commas", () => {
    const broken = '{\n  "name": "Ghanex",\n}';
    const res = validateJson(broken);
    expect(res.valid).toBe(false);
    if (!res.valid) {
      expect(res.error.line).toBe(3);
      expect(res.error.column).toBeGreaterThanOrEqual(1);
      expect(res.error.hint.toLowerCase()).toContain("trailing comma");
      expect(res.error.snippet).toContain("^");
    }
  });

  it("points to the first syntax issue when the runtime omits an error position", () => {
    const broken = `{
  "users": [
    {
      "skills": [
        "React",
        "JavaScript",
        "Python",]
        "MongoDB"
      ]
    }
  ]
}`;

    const validation = validateJson(broken);
    expect(validation.valid).toBe(false);
    if (!validation.valid) {
      expect(validation.error.line).toBe(7);
      expect(validation.error.hint.toLowerCase()).toContain("trailing comma");
      expect(validation.error.snippet).toContain('Python",]');
    }

    const formatted = formatJson(broken);
    expect(formatted.ok).toBe(false);
    if (!formatted.ok) {
      expect(formatted.error.line).toBe(7);
    }
  });

  it("rejects empty input gracefully", () => {
    const res = validateJson("   ");
    expect(res.valid).toBe(false);
    if (!res.valid) {
      expect(res.error.message).toContain("empty");
    }
  });
});
