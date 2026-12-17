import assert from "node:assert/strict";
import { supabaseAdmin } from "../../db/supabase.js";
import { resolveJobImageUrl } from "../jobImageUrl.js";

async function main() {
  // Enable the configured branch without using real credentials or making requests.
  process.env.SUPABASE_URL = "http://localhost:54321";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "check-only";

  const storage = supabaseAdmin.storage;
  const originalFrom = storage.from;
  const originalNow = Date.now;
  const lifetime = 3600;
  let now = 1_000_000;
  let signingCalls = 0;
  Date.now = () => now;

  storage.from = (bucket) => {
    assert.equal(bucket, "job-images");
    const files = originalFrom.call(storage, bucket);
    files.createSignedUrl = async (path, expiresIn) => {
      assert.equal(path, "check/image.png");
      assert.equal(expiresIn, lifetime);
      signingCalls += 1;
      now += 100;
      return { data: { signedUrl: `https://example.test/image.png?v=${signingCalls}` }, error: null };
    };
    return files;
  };

  try {
    const first = await resolveJobImageUrl("check/image.png");
    assert.equal(await resolveJobImageUrl("check/image.png"), first);
    assert.equal(signingCalls, 1);

    now = 1_000_000 + lifetime * 1000;
    assert.notEqual(await resolveJobImageUrl("check/image.png"), first);
    assert.equal(signingCalls, 2);
  } finally {
    storage.from = originalFrom;
    Date.now = originalNow;
  }

  console.log("jobImageUrlCache.check 통과");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
