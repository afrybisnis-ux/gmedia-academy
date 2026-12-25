import test from "node:test";
import assert from "node:assert/strict";
import {
  FALLBACK_MEMBER_BUSINESSES,
  normalizeApprovedBusinesses,
  splitIntoMarqueeRows,
} from "./member-businesses.ts";

test("filters only approved submissions and strips unsafe/private fields", () => {
  const result = normalizeApprovedBusinesses([
    {
      id: "sub-1",
      status: "approved",
      startupName: "Peduly",
      legalName: "PT. Peduly Gotong Royong",
      category: "Teknologi, Software & AI",
      city: "Surabaya",
      tagline: "Platform donasi transparan",
      logoUrl: "https://example.com/logo.png",
      website: "peduly.com",
      founderName: "Budi",
      whatsappBusiness: "08123456789",
    },
    { id: "sub-2", status: "pending", startupName: "Pending Co" },
    {
      id: "sub-3",
      status: "approved",
      startupName: "BadLink",
      website: "javascript:alert(1)",
    },
  ]);

  assert.equal(result.length, 2);
  assert.equal(result[0].name, "Peduly");
  assert.equal(result[0].websiteUrl, "https://peduly.com");
  assert.equal("whatsappBusiness" in result[0], false);
  assert.equal(result[1].websiteUrl, "");
  assert.equal(result[1].initials, "BA");
});

test("splitIntoMarqueeRows pads small lists so each track has at least minPerTrack items", () => {
  const { topRow, bottomRow } = splitIntoMarqueeRows(
    FALLBACK_MEMBER_BUSINESSES.slice(0, 2),
    6
  );
  assert.ok(topRow.length >= 6);
  assert.ok(bottomRow.length >= 6);
});
