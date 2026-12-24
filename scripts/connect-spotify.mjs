// Run locally with the public Spotify client ID as the first argument.
import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { appendFileSync } from "node:fs";
const client_id = process.argv[2];
if (!client_id || !/^[a-zA-Z0-9]+$/.test(client_id)) throw Error("Provide the Spotify client ID");
const redirect_uri = "http://127.0.0.1:4387/callback";
const state = randomBytes(24).toString("hex");
const code_verifier = randomBytes(48).toString("base64url");
const query = new URLSearchParams({
  client_id, redirect_uri, state, response_type: "code",
  scope: "user-read-currently-playing user-read-recently-played",
  code_challenge_method: "S256",
  code_challenge: createHash("sha256").update(code_verifier).digest("base64url"),
});
const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect_uri);
  const code = url.searchParams.get("code");
  if (url.pathname !== "/callback" || !code || url.searchParams.get("state") !== state) {
    res.writeHead(400).end("Authorization incomplete.");
    return;
  }
  try {
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST", body: new URLSearchParams({
        client_id, code_verifier, code, redirect_uri, grant_type: "authorization_code",
      }),
    });
    const { refresh_token } = await response.json();
    if (!response.ok || !refresh_token) throw Error();
    appendFileSync(".env.local", `\nSPOTIFY_CLIENT_ID=${client_id}\nSPOTIFY_REFRESH_TOKEN=${refresh_token}\n`, { mode: 0o600 });
    res.end("Spotify connected locally. You can close this tab.");
    server.close();
  } catch { res.writeHead(500).end("Connection failed. Try again."); }
});
server.listen(4387, "127.0.0.1", () => console.log("https://accounts.spotify.com/authorize?" + query));
