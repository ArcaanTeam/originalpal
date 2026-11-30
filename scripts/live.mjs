import { spawnSync } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

const root = new URL("../", import.meta.url);
const envFile = new URL(".env.live", root);
const stopping = process.argv[2] === "stop";

function docker(args, failureMessage) {
  const result = spawnSync("docker", args, { cwd: root, stdio: "inherit" });
  if (result.error || result.status !== 0) {
    throw new Error(failureMessage);
  }
}

try {
  if (!existsSync(envFile)) {
    if (stopping) {
      console.log("The local preview has not been set up in this checkout.");
      process.exit(0);
    }
    const config = {
      ORIGINALPAL_LIVE_DB_PASSWORD: randomBytes(24).toString("hex"),
      ORIGINALPAL_LIVE_JWT_SECRET: randomBytes(32).toString("hex"),
      ORIGINALPAL_LIVE_ADMIN_PASSWORD: randomBytes(12).toString("hex"),
    };
    try {
      writeFileSync(
        envFile,
        Object.entries(config)
          .map(([name, value]) => `${name}=${value}\n`)
          .join(""),
        { flag: "wx", mode: 0o600 },
      );
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }

  docker(
    ["info", "--format", "{{.ServerVersion}}"],
    "Docker is unavailable. Start Docker Desktop or the Docker Engine and run the command again.",
  );

  const compose = [
    "compose",
    "--env-file",
    ".env.live",
    "-f",
    "compose.live.yaml",
    "--project-name",
    "originalpal-live",
  ];
  if (stopping) {
    docker([...compose, "stop"], "Could not stop the local preview.");
  } else {
    const config = parseEnv(readFileSync(envFile, "utf8"));
    const jwtSecret =
      process.env.ORIGINALPAL_LIVE_JWT_SECRET ||
      config.ORIGINALPAL_LIVE_JWT_SECRET;
    const customerCode = String(
      createHmac("sha256", jwtSecret)
        .update("originalpal preview customer OTP")
        .digest()
        .readUInt32BE() % 1_000_000,
    ).padStart(6, "0");
    process.env.ORIGINALPAL_LIVE_CUSTOMER_OTP = customerCode;
    process.env.ORIGINALPAL_LIVE_ORDER_EXPIRY_TOKEN = createHmac(
      "sha256",
      jwtSecret,
    )
      .update("originalpal preview order expiry")
      .digest("hex");
    const port =
      process.env.ORIGINALPAL_LIVE_PORT ||
      config.ORIGINALPAL_LIVE_PORT ||
      "3100";
    const password =
      process.env.ORIGINALPAL_LIVE_ADMIN_PASSWORD ||
      config.ORIGINALPAL_LIVE_ADMIN_PASSWORD;
    console.log(
      "Starting the local preview. The first build may take several minutes.",
    );
    docker(
      [
        ...compose,
        "up",
        "--build",
        "--detach",
        "--wait",
        "--wait-timeout",
        "180",
      ],
      "The local preview could not start. Check the Docker output above for the failing step.",
    );
    console.log(`\nStorefront  http://localhost:${port}/store`);
    console.log(`Admin       http://localhost:${port}/login`);
    console.log(`Sign in as admin with password ${password}`);
    console.log(`Customer    http://localhost:${port}/store/account/profile`);
    console.log(`Request a code for 09000000000 and enter ${customerCode}`);
    console.log("Run pnpm live:stop to stop the preview.");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
