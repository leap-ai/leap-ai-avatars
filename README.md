# AI avatar and headshot generator with the Leap API

Turn a selfie into a square profile picture with Node.js and JavaScript. Choose one of eight avatar styles or four headshot settings.

This version replaces the 2023 fine-tuning app. It uses one reference photo. You no longer need a custom model or a key in the browser.

[Use this template](https://github.com/leap-ai/leap-ai-avatars/generate) · [Leap docs](https://www.tryleap.ai/docs/quickstart) · [Get an API key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_readme)

![Local demo of AI avatar and headshot generator with the Leap API](preview.png)

## Try the local demo

Use Node.js 22.13 or newer. The app has no package dependencies. The demo makes no calls to Leap.

```sh
git clone https://github.com/leap-ai/leap-ai-avatars.git
cd leap-ai-avatars
npm test
npm start
```

Open [http://127.0.0.1:4314](http://127.0.0.1:4314). Pick a style. Select **Check price**, then **Run demo**. The offline demo always shows the same local illustration. It never reads a photo.

## Connect to Leap

1. Stop the local server.
2. [Create a workspace key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-ai-avatars_setup) with `generations:read` and `generations:write`.
3. Copy [`.env.example`](.env.example) to `.env` in this directory.
4. Set `LEAP_API_KEY` in that file. Set `LEAP_LIVE=1` to enable live mode.
5. Run `npm start` again. Reload the page and check for **Live**.

Use a clear, well-lit photo of yourself. Choose a JPEG, PNG or WebP file up to 4 MB. Check your preview and consent to upload.
**Check price** sends the photo to your Leap workspace. **Generate** uses paid credit.
The model uses the photo as a reference. Likeness varies. Inspect the face before you share the result.

The server requests [source deletion](https://www.tryleap.ai/docs/files) after a failed quote, a discard, an unused quote expiry or a final job status.
A disconnect, server restart or API error can leave the upload in your workspace. Check your files in Leap.
Deleting an upload does not delete the result. Leap retains results in your workspace.

## How it works

[client.js](client.js) runs in the browser. [leap.js](leap.js) runs on the server and talks to Leap.
[local.js](local.js) limits requests to the local address, checks the browser origin and serves only the demo files.

1. The browser redraws the photo at up to 1536 pixels on its longest side. The JPEG omits the original filename and EXIF data.
2. The server sends the image bytes to [POST /v1/files](https://www.tryleap.ai/docs/files). It accepts no file ID from the browser.
3. An avatar uses [leap/avatar@1](https://api.tryleap.ai/v1/public/models/leap/avatar@1) in preview. The server passes the uploaded ID in `photo`. A headshot uses [leap/headshot@3](https://api.tryleap.ai/v1/public/models/leap/headshot@3) with the ID in `photos`, a one-item array.
4. Both paths request one square output. The server sends the same inputs for the quote and the generation.

A quote is free and lasts five minutes in this app. The server checks the price again before [POST /v1/generations](https://www.tryleap.ai/docs/generations). A changed price stops the run. A quote does not lock the price.
Retry a lost response with **Resume this run**. The server uses the same idempotency key.
Keep the tab and server open. Closing either does not cancel a paid run. If you lose the page, check Leap before you retry.
Output links expire after 24 hours. Save your result.

## Before you publish your own app

Keep this example on a trusted computer. Anyone with local access can use the server.
Keep the key out of browser code, screenshots, logs and Git.
Add sign-in, per-user access checks, rate limits and a budget before you expose the server to other users.
Store each run and its idempotency key with its owner in a database.

For a 401, check the key on the server. For a 403, check its scopes.
For a 402, check your [plan and credit](https://www.tryleap.ai/docs/pricing).
For a 429, wait before you retry. See [API errors](https://www.tryleap.ai/docs/errors).

The Leap mark identifies the API provider. Replace it with your own branding for your project.

[More Leap examples](https://github.com/leap-ai) · [MIT license](LICENSE.md)
