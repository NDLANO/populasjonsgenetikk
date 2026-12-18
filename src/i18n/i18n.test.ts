import { describe, expect, it } from "vitest";
import nb from "./nb.json";
import nn from "./nn.json";
import { hasExplicitLang, langFromSearch, translator } from "./i18n";

describe("bokmål og nynorsk", () => {
  it("har nøyaktig de samme nøklene", () => {
    expect(Object.keys(nn).sort()).toEqual(Object.keys(nb).sort());
  });
  it("beholder de samme plassholderne i begge målformer", () => {
    for (const key of Object.keys(nb) as Array<keyof typeof nb>) {
      const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
      expect(placeholders(nn[key]), key).toEqual(placeholders(nb[key]));
    }
  });
  it("ingen tom tekst", () => {
    expect(Object.values(nn).every((v) => v.trim().length > 0)).toBe(true);
  });
  it("velger nynorsk bare med ?lang=nn, ellers bokmål", () => {
    expect(langFromSearch("?lang=nn")).toBe("nn");
    expect(langFromSearch("?lang=xx")).toBe("nb");
    expect(langFromSearch("")).toBe("nb");
  });
  it("skjuler språkvalget bare ved en gyldig lang-parameter", () => {
    expect(hasExplicitLang("?lang=nb")).toBe(true);
    expect(hasExplicitLang("?lang=nn")).toBe(true);
    expect(hasExplicitLang("?lang=xx")).toBe(false);
    expect(hasExplicitLang("?lang=")).toBe(false);
    expect(hasExplicitLang("")).toBe(false);
  });
  it("setter inn verdier i teksten", () => {
    expect(translator("nb")("population", { n: 2 })).toBe("Populasjon 2");
  });
});
