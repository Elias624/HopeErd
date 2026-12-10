(function (global) {
  const projectUrl = "https://ztzfrbtqelyonuehavnx.supabase.co";
  const publishableKey = "sb_publishable_Hf59baP11j0dvtBVPVd7OA_AO8ayvgI";
  const sdkUrl = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
  let clientPromise;

  function getClient() {
    if (!clientPromise) {
      clientPromise = import(sdkUrl).then(({ createClient }) => {
        if (typeof createClient !== "function") {
          throw new Error("The Supabase JavaScript SDK did not provide createClient.");
        }
        return createClient(projectUrl, publishableKey);
      });
    }
    return clientPromise;
  }

  async function checkConnection() {
    const response = await fetch(`${projectUrl}/auth/v1/health`, {
      headers: { apikey: publishableKey },
    });
    if (!response.ok) {
      throw new Error(`Supabase connection check failed: HTTP ${response.status}`);
    }
    return response.json();
  }

  async function checkTableAccess(tableName) {
    const client = await getClient();
    const { data } = await client.auth.getSession();
    const token = data.session ? data.session.access_token : publishableKey;
    const response = await fetch(
      `${projectUrl}/rest/v1/${encodeURIComponent(tableName)}?select=*&limit=0`,
      { headers: { apikey: publishableKey, Authorization: `Bearer ${token}` } }
    );
    if (!response.ok) {
      const details = await response.text();
      throw new Error(
        `Supabase access check failed for "${tableName}": HTTP ${response.status} ${details}`
      );
    }
    return true;
  }

  global.HopeSupabase = { getClient, checkConnection, checkTableAccess };
})(window);
