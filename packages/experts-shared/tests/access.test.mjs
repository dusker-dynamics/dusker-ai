import assert from "node:assert/strict";
import { test } from "node:test";
import { isActiveAdmin, isOwnedStoragePath } from "../src/access.ts";

test("privileged access requires both a known active status and admin role", () => {
  assert.equal(isActiveAdmin({ role: "admin", status: "active" }), true);
  for (const profile of [null, undefined, {}, { role: "admin" },
    { role: "admin", status: "banned" }, { role: "admin", status: "pending" },
    { role: "user", status: "active" }, { role: "ADMIN", status: "active" }]) {
    assert.equal(isActiveAdmin(profile), false);
  }
});

test("privileged storage operations reject cross-owner and ambiguous paths", () => {
  const owner = "00000000-0000-0000-0000-000000000001";
  assert.equal(isOwnedStoragePath(owner, `${owner}/123-resume.pdf`), true);
  assert.equal(isOwnedStoragePath(owner, `${owner}/folder/resume.pdf`), true);
  for (const path of [null, undefined, "", `${owner}/`, `${owner}//resume.pdf`,
    "00000000-0000-0000-0000-000000000002/resume.pdf",
    `${owner}/../other/resume.pdf`, `${owner}/./resume.pdf`, `${owner}/%2e%2e/file`,
    `${owner}/folder\\file.pdf`, `${owner}/file.pdf?x=1`, `${owner}/file#fragment`,
    `${owner}/file\u0000.pdf`, `${owner}/file\n.pdf`, `/${owner}/resume.pdf`]) {
    assert.equal(isOwnedStoragePath(owner, path), false, String(path));
  }
  assert.equal(isOwnedStoragePath("", "/resume.pdf"), false);
  assert.equal(isOwnedStoragePath("not-a-user", "not-a-user/resume.pdf"), false);
});
