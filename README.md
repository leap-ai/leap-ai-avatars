<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/leap-ai/leap-ai-avatars/main/artwork/mobile-dark.webp">
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/leap-ai/leap-ai-avatars/main/artwork/mobile.webp">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/leap-ai/leap-ai-avatars/main/artwork/desktop-dark.webp">
  <img src="https://raw.githubusercontent.com/leap-ai/leap-ai-avatars/main/artwork/desktop.webp" width="100%" alt="One photo, new looks. Comic and 3D character portraits from the Leap avatar gallery.">
</picture>

# AI avatar and headshot generator

Turn one selfie into a square portrait with eight avatar styles and four headshot settings. [Make your own](#connect-to-leap).

[Use this template](https://github.com/leap-ai/leap-ai-avatars/generate) · [Avatar and headshot inputs](https://www.tryleap.ai/docs/models?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_docs#models-and-presets) · [Avatar styles](https://www.tryleap.ai/recipes/avatar?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_product) · [Get an API key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_readme)

**Try the sample without an API key.** The app shows a saved portrait. It does not read your photo. The demo runs on Node.js 22.13 or later with no packages to install.

[Connect a server key](#connect-to-leap) to use your own input. Check the price for free. A successful run uses paid credit.

```sh
git clone https://github.com/leap-ai/leap-ai-avatars.git
cd leap-ai-avatars && npm start
```

Open [http://127.0.0.1:4314](http://127.0.0.1:4314). Pick a style. Select **Check price**, then **Run demo**. The offline demo always shows the same local illustration. It never reads a photo.

## Call the API directly

After uploading a reference photo to `POST /v1/files` (getting `file_...`), quote first and generate with a fresh UUID `idempotency-key`:

```sh
curl -fsS https://api.tryleap.ai/v1/generations \
  -H "x-api-key: $LEAP_API_KEY" \
  -H "idempotency-key: $(uuidgen)" \
  -H "prefer: wait=60" \
  -H "content-type: application/json" \
  -d '{"model":"leap/avatar@1","input":{"photo":"file_FROM_UPLOAD","style":"clay","aspect_ratio":"1:1","n":1}}'
```

Using Claude Code, Codex, or Cursor? Install [Leap Agent Skills](https://github.com/leap-ai/skills) with `npx --yes skills add leap-ai/skills -y --agent claude-code`.

## Examples made on Leap

[![Four different people in 3D, comic book, clay and pixel art styles.](artwork/gallery.webp)](https://www.tryleap.ai/recipes/avatar?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_gallery)

[See the full gallery on Leap](https://www.tryleap.ai/recipes/avatar?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_gallery). These are examples from the public catalog. Your results will vary.

Choose **Comic book** or **3D character**. For a live run, preview your own photo and give permission before requesting a quote.

<details>
<summary>See the local demo and run its tests</summary>

![Avatar style selector and a sample portrait illustration](preview.png)

Run `npm test` to check success and error cases offline.

</details>

## Switch from a clay avatar to a headshot

Use a single file ID for an avatar. For a professional portrait, switch the model to `leap/headshot@3`, set `style` to `corporate` and replace `photo` with `"photos": ["file_FROM_UPLOAD"]`. The headshot model expects a list.

This is the body for `POST /v1/quotes`. Replace `file_FROM_UPLOAD` with the ID from [POST /v1/files](https://www.tryleap.ai/docs/files?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_docs).

```json
{
  "model": "leap/avatar@1",
  "input": {
    "photo": "file_FROM_UPLOAD",
    "style": "clay",
    "n": 1,
    "aspect_ratio": "1:1"
  }
}
```

Check the current `style` options from your terminal with Node.js. This reads the public schema without a key. It sends no prompt or file and starts no run.

```sh
node --input-type=module <<'JS'
const response = await fetch("https://api.tryleap.ai/v1/public/models/leap/avatar@1")
if (!response.ok) throw Error("Model lookup failed " + response.status)
const model = await response.json()
console.log(model.id, model.status, model.input_schema.properties.style)
JS
```

## Connect to Leap

1. Stop the local server.
2. [Create a workspace key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_setup) with `generations:read` and `generations:write`.
3. Copy [`.env.example`](.env.example) to `.env` in this directory.
4. Set `LEAP_API_KEY` in that file. Set `LEAP_LIVE=1` to enable live mode.
5. Run `npm start` again. Reload the page and check for **Live**.

Use a clear, well-lit photo of yourself. Choose a JPEG, PNG or WebP file up to 4 MB. Check your preview and consent to upload.
**Check price** sends the photo to your Leap workspace. **Generate** uses paid credit.
The model uses the photo as a reference. Likeness varies. Inspect the face before you share the result.

The server requests [source deletion](https://www.tryleap.ai/docs/files?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_docs) after a failed quote, a clear refusal on the first submission, a discard, an unused quote expiry or a final job status.
A disconnect, server restart or API error can leave the upload in your workspace. Check your files in Leap.
Deleting an upload does not delete the result. Leap retains results in your workspace.

## How it works

This version replaces the 2023 fine-tuning app. It uses one reference photo. You no longer need a custom model or a key in the browser.

[client.js](client.js) runs in the browser. [leap.js](leap.js) runs on the server and talks to Leap.
[local.js](local.js) limits requests to the local address, checks the browser origin and serves only the demo files.

1. The browser redraws the photo at up to 1536 pixels on its longest side. The JPEG omits the original filename and EXIF data.
2. The server sends the image bytes to [POST /v1/files](https://www.tryleap.ai/docs/files?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_docs). It accepts no file ID from the browser.
3. An avatar uses [leap/avatar@1](https://api.tryleap.ai/v1/public/models/leap/avatar@1) in preview. The server passes the uploaded ID in `photo`. A headshot uses [leap/headshot@3](https://api.tryleap.ai/v1/public/models/leap/headshot@3) with the ID in `photos`, a one-item array.
4. Both paths request one square output. The server sends the same inputs for the quote and the generation.

A quote is free and lasts five minutes in this app. The server checks the price again before [POST /v1/generations](https://www.tryleap.ai/docs/generations?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_docs). A changed price stops the run. A quote does not lock the price.
Retry a lost response with **Resume this run**. The server uses the same idempotency key.
Keep the tab and server open. Closing either does not cancel a paid run. If you lose the page, check Leap before you retry.
Output links expire after 24 hours. Save your result.

If the first submission times out, check your runs in Leap. **Resume this run** sends the same request and key if the server still needs a run ID. If Leap never received the original request, this can start a paid run at the current price.

## Before you publish your own app

Keep this example on a trusted computer. Anyone with local access can use the server.
Keep the key out of browser code, screenshots, logs and Git.
Add sign-in, per-user access checks, rate limits and a budget before you expose the server to other users.
Store each run and its idempotency key with its owner in a database.

For a 401, check the key on the server. For a 403, check its scopes.
For a 402, check your [plan and credit](https://www.tryleap.ai/docs/pricing?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_docs).
For a 429, wait before you retry. See [API errors](https://www.tryleap.ai/docs/errors?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_docs).

The MIT license covers the code. Replace the Leap branding and artwork when you publish your own app.

[More Leap examples](https://github.com/leap-ai) · [MIT license](LICENSE.md)

[Headshot generator](https://www.tryleap.ai/tools/headshot-generator) · [All eight GitHub examples](https://www.tryleap.ai/docs/examples/github?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_examples) · [Leap API and MCP](https://www.tryleap.ai/developers?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_developers)
