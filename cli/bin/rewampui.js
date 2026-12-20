#!/usr/bin/env node
import { runAdd } from '../src/commands/add.js';
import { runInit } from '../src/commands/init.js';

const [, , command, ...args] = process.argv;

async function main() {
  if (command === 'init') {
    await runInit(args);
    return;
  }

  if (command === 'add') {
    await runAdd(args);
    return;
  }

  console.log(`rewampui <command>

Commands:
  init                  Create a components.json config in the current project
  add <component...>    Copy one or more component sources + deps into your project
  add --all             Install every component in the registry

Examples:
  npx rewampui init
  npx rewampui add soft-aurora
  npx rewampui add liquid-todo growth-chart
  npx rewampui add --all

  pnpm dlx rewampui add soft-aurora
  bunx rewampui add soft-aurora
  yarn dlx rewampui add soft-aurora`);
  // No command, or help asked for, is success; an unknown command is not.
  const askedForHelp = !command || command === '--help' || command === '-h' || command === 'help';
  process.exit(askedForHelp ? 0 : 1);
}

main().catch((err) => {
  console.error(`✖ ${err.message}`);
  // Node's fetch() wraps the real reason (DNS failure, TLS interception,
  // proxy refusal, etc.) in `.cause` and reports only the generic "fetch
  // failed" as the top-level message — surface it so this is debuggable.
  if (err.cause) {
    console.error(`  cause: ${err.cause.message || err.cause}`);
  }
  if (/fetch/i.test(err.message)) {
    const proxyVars = ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy', 'NO_PROXY', 'no_proxy', 'NODE_EXTRA_CA_CERTS'];
    const setProxyVars = proxyVars.filter((k) => process.env[k]);
    console.error(`  node: ${process.version}`);
    console.error(`  proxy env vars set: ${setProxyVars.length ? setProxyVars.map((k) => `${k}=${process.env[k]}`).join(', ') : 'none'}`);
  }
  process.exit(1);
});
