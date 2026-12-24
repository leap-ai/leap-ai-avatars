import { server } from "./local.js";
import { createApp } from "./leap.js";

const port = Number(process.env.PORT || 4314);
const live = process.env.LEAP_LIVE === "1";
if (live && !process.env.LEAP_API_KEY)
  throw Error("Set LEAP_API_KEY or use LEAP_LIVE=0.");
server(createApp(live ? process.env.LEAP_API_KEY : null)).listen(
  port,
  "127.0.0.1",
  () => {
    console.log(
      "http://127.0.0.1:" + port + (live ? " (live)" : " (local demo)"),
    );
  },
);
