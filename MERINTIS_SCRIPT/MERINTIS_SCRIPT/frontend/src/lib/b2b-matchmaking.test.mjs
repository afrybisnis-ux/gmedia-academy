import test from "node:test";
import assert from "node:assert/strict";
import {
  SEED_BUSINESS_MEMBERS,
  filterBusinessMembers,
  parseStoredCollabRequests,
  validateCollabProposal,
  getAuthorizedContact,
} from "./b2b-matchmaking.ts";

test("filterBusinessMembers filters by sector, scale, goal, and keyword across offers/needs", () => {
  const bySector = filterBusinessMembers(SEED_BUSINESS_MEMBERS, {
    search: "",
    sector: "Agribisnis & Logistik",
    scale: "all",
    goal: "all",
  });
  assert.ok(bySector.length >= 1);
  assert.ok(bySector.every((m) => m.sector === "Agribisnis & Logistik"));

  const byKeyword = filterBusinessMembers(SEED_BUSINESS_MEMBERS, {
    search: "kemasan",
    sector: "all",
    scale: "all",
    goal: "all",
  });
  assert.ok(byKeyword.length >= 1);

  const empty = filterBusinessMembers(SEED_BUSINESS_MEMBERS, {
    search: "tidak-akan-ketemu-xyz",
    sector: "all",
    scale: "all",
    goal: "all",
  });
  assert.equal(empty.length, 0);
});

test("parseStoredCollabRequests safely handles null, corrupt JSON, and non-array values", () => {
  assert.deepEqual(parseStoredCollabRequests(null), []);
  assert.deepEqual(parseStoredCollabRequests("{bad-json"), []);
  assert.deepEqual(parseStoredCollabRequests('{"not":"array"}'), []);
});

test("validateCollabProposal rejects self-request, short summary, invalid URL, and duplicate pending request", () => {
  const existing = [
    {
      id: "req-1",
      senderId: "usr-member",
      senderName: "Budi",
      senderRole: "Pemilik Usaha",
      senderAvatar: "BS",
      recipientId: "m-1",
      recipientName: "Arif",
      collabGoal: "Cari Supplier / Vendor",
      proposedScheme: "Pengadaan / Beli Putus",
      proposalSummary: "Kami membutuhkan pengiriman kargo rutin mingguan jalur Surabaya-Jakarta.",
      status: "pending",
      createdAt: "2026-12-25T00:00:00Z",
    },
  ];

  const selfCheck = validateCollabProposal({
    senderId: "usr-member",
    recipientId: "usr-member",
    proposalSummary: "Ringkasan kebutuhan kerja sama B2B yang cukup panjang untuk lolos validasi.",
    existingRequests: [],
  });
  assert.equal(selfCheck.ok, false);

  const shortCheck = validateCollabProposal({
    senderId: "usr-member",
    recipientId: "m-2",
    proposalSummary: "Terlalu pendek",
    existingRequests: [],
  });
  assert.equal(shortCheck.ok, false);

  const badUrl = validateCollabProposal({
    senderId: "usr-member",
    recipientId: "m-2",
    proposalSummary: "Kami ingin mengajukan kerja sama pengadaan kemasan makanan untuk 12 outlet.",
    catalogUrl: "javascript:alert(1)",
    existingRequests: [],
  });
  assert.equal(badUrl.ok, false);

  const duplicatePending = validateCollabProposal({
    senderId: "usr-member",
    recipientId: "m-1",
    proposalSummary: "Kami ingin mengajukan kerja sama pengiriman logistik untuk distribusi produk.",
    existingRequests: existing,
  });
  assert.equal(duplicatePending.ok, false);

  const valid = validateCollabProposal({
    senderId: "usr-member",
    recipientId: "m-2",
    proposalSummary: "Kami ingin mengajukan kerja sama pengadaan kemasan makanan untuk 12 outlet.",
    catalogUrl: "https://contohusaha.id/katalog",
    existingRequests: existing,
  });
  assert.equal(valid.ok, true);
});

test("getAuthorizedContact reveals WhatsApp only when collaboration request is accepted", () => {
  const target = SEED_BUSINESS_MEMBERS[0];
  const pendingReq = [
    {
      id: "req-p",
      senderId: "usr-member",
      senderName: "Budi",
      senderRole: "Pemilik Usaha",
      senderAvatar: "BS",
      recipientId: target.id,
      recipientName: target.name,
      collabGoal: "Cari Klien B2B",
      proposedScheme: "Pengadaan / Beli Putus",
      proposalSummary: "Ajakan kerja sama yang masih menunggu konfirmasi calon mitra.",
      status: "pending",
      createdAt: "2026-12-25T00:00:00Z",
    },
  ];
  assert.equal(getAuthorizedContact(target, pendingReq, "usr-member"), null);

  const acceptedReq = [{ ...pendingReq[0], status: "accepted" }];
  const contact = getAuthorizedContact(target, acceptedReq, "usr-member");
  assert.ok(contact);
  assert.equal(contact.phoneWhatsapp, target.contact.phoneWhatsapp);
});
