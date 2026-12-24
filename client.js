const $ = (id) => document.getElementById(id);
const form = document.querySelector("form");
const controls = document.querySelector("fieldset");
async function post(path, body = {}) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok)
    throw Object.assign(Error(data.error || "Use the local server address."), {
      rejected: data.rejected,
      beforeSubmission: data.beforeSubmission,
    });
  return data;
}
const message = (text) => ($("status").textContent = text);
const go = $("go"),
  reset = $("reset");
let live = false,
  quote,
  action;
const lock = (value) => {
  for (const el of controls.querySelectorAll("input,select,textarea,button"))
    if (el !== go) el.disabled = value;
};
const caption = (text) => ($("caption").textContent = text);
const photo = $("photo");
$("style").onchange = () => {
  $("model").textContent =
    $("style").selectedIndex < 8 ? "leap/avatar@1" : "leap/headshot@3";
};
let preview;
photo.onchange = () => {
  if (preview) URL.revokeObjectURL(preview);
  const f = photo.files[0];
  const valid =
    f &&
    f.size <= 4000000 &&
    ["image/jpeg", "image/png", "image/webp"].includes(f.type);
  photo.setCustomValidity(
    valid ? "" : "Choose a JPEG, PNG or WebP file up to 4 MB.",
  );
  preview = valid ? URL.createObjectURL(f) : null;
  $("media").src = preview || "/sample.svg";
  $("media").alt = valid ? "Your local photo" : "Local sample";
  $("open").hidden = true;
  $("consent").checked = false;
  caption(valid ? "Local preview · No upload yet" : "Sample illustration");
};
// Re-encode pixels locally so EXIF and the original filename stay off the wire.
async function preparePhoto(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1536 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.9).split(",")[1];
  } finally {
    bitmap.close();
  }
}
reset.onclick = async () => {
  reset.disabled = true;
  try {
    if (quote && !action) await post("/discard", quote);
    location.reload();
  } catch (error) {
    message(error.message + " Reload to reset locally.");
    reset.disabled = false;
  }
};
async function poll() {
  for (let i = 0; i < 180; i++) {
    const run = await post(action, quote);
    action = "/status";
    const extra = run.sourcePending ? " Check the original file in Leap." : "";
    if (run.status === "succeeded") {
      $("media").src = run.url;
      $("media").alt = live ? "Your result" : "Local sample";
      $("open").href = run.url;
      $("open").hidden = false;
      caption(live ? "Result · $" + run.cost : "Demo result · $0.00");
      go.hidden = true;
      message(
        (live
          ? "Complete. Save the image within 24 hours."
          : "Demo complete. This is a fixed sample.") + extra,
      );
      return;
    }
    if (["failed", "canceled"].includes(run.status)) {
      go.hidden = true;
      message("Run " + run.status + ". No charge." + extra);
      return;
    }
    message(
      (run.status === "queued" ? "Queued" : "In progress") +
        (run.id ? " · " + run.id : ""),
    );
    await new Promise((r) => setTimeout(r, run.wait * 1000));
  }
  throw Error("Checks paused. Resume this run to see the result.");
}
form.onsubmit = async (event) => {
  event.preventDefault();
  controls.disabled = true;
  reset.disabled = true;
  try {
    if (!quote) {
      message("Requesting a quote…");
      const data = { style: $("style").value };
      if (live) {
        data.consent = $("consent").checked;
        data.image = await preparePhoto(photo.files[0]);
      }
      quote = await post("/quote", data);
      lock(true);
      reset.hidden = false;
      reset.textContent = "Discard quote and upload";
      go.textContent = (live ? "Generate" : "Run demo") + " · $" + quote.cost;
      message(
        live
          ? "Review the quote. Confirm within five minutes."
          : "No charge. The demo returns the same sample for every selection.",
      );
      return;
    }
    action ??= "/start";
    go.textContent = "Resume this run";
    reset.textContent = "Start over";
    message("Request sent…");
    await poll();
  } catch (error) {
    if (error.rejected) {
      go.hidden = true;
      reset.hidden = false;
      message(error.message);
      return;
    }
    message(
      error.message +
        (action ? " Check your runs in Leap before you start over." : ""),
    );
    if (action === "/start" && error.beforeSubmission) {
      action = null;
      go.hidden = true;
      reset.textContent = "Discard quote";
      message(error.message + " No run started.");
    }
  } finally {
    controls.disabled = false;
    reset.disabled = false;
  }
};
try {
  live = (await post("/mode")).live;
  $("mode").textContent = live ? "Live" : "Local demo";
  $("notice").textContent = live
    ? "Check price uploads your photo. Generate uses paid credit. The app requests source deletion after a result or discard. Leap keeps results. A disconnect can leave the upload in your workspace."
    : "No upload or API key. Live mode uses one selfie and shows the price before you generate.";
  $("upload").hidden = !live;
  $("example").hidden = live;
  photo.required = live;
  $("consent").required = live;
  controls.disabled = false;
} catch {
  message("Check your local server and reload.");
}
