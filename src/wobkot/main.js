const logger = {
  verbose: false,
  lines: [],
  max_lines: 3000,

  init() {
    this.console = document.getElementById('console');
    this.flush();
  },
  info(msg) { this.log('[+]', `${msg}`); },
  error(msg) { this.log('[-]', `${msg}`); },
  debug(msg) { if (this.verbose) this.log('[*]', `${msg}`); },
  log(prefix, msg) {
    const text = `${prefix} ${String(msg).replace(/\n/g, `\n${prefix} `)}\n`;
    this.lines.push(text);
    if (this.lines.length > this.max_lines) this.lines.splice(0, this.lines.length - this.max_lines);
    if (this.console && document.body && document.body.classList.contains('debug')) {
      this.console.append(text);
      this.console.scrollTop = this.console.scrollHeight;
    }
  },
  text() { return this.lines.join(''); },
  flush() {
    if (this.console) {
      this.console.textContent = this.text();
      this.console.scrollTop = this.console.scrollHeight;
    }
  },
};

window.__jbLog = () => logger.text();
window.__jbFlush = () => logger.flush();

window.onerror = function (message, source, line, column, error) {
  let msg = message;

  if (error && error.stack) {
    msg += `\n${error.stack}`;
  } else {
    msg += `\n@${source}:${line}:${column}`;
  }

  logger.error(msg);
  return true;
};

window.onunhandledrejection = function (event) {
  const err = event.reason;

  let msg = err && err.message ? err.message : String(err);

  if (err && err.stack) {
    msg += `\n${err.stack}`;
  }

  logger.error(msg);
};

function load_script(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = () => {
      reject(new Error(`Failed to load script: ${src}`));
    };
    document.head.appendChild(script);
  });
}

async function load_file(src) {
  const res = await fetch(src);

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${src}`);
  }

  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

async function main() {
  await load_script('src/wobkot/misc.js');

  version.init();

  switch (version.console) {
    case 4:
      await load_script('src/wobkot/ps4/impl.js');
      break;
    default:
      throw new Error(`Unsupported console ${version.console}`);
  }

  await load_script('src/wobkot/userland.js');
  await userland_main();

  await load_script('src/wobkot/kernel.js');
  await kernel_main();

  if (window.__jbDone) {
    try { window.__jbDone(); } catch (e) {}
  }
}

logger.init();
main();
