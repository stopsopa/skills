/**
 * =================
 * Transpiled with transpile.ts, see transpile.ignore
 * =================
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import process from "node:process";
import { fileURLToPath } from "node:url";
class HardlinkError extends Error {
}
function fail(msg) {
  throw new HardlinkError(msg);
}
const ARROWS = {
  "->": "hardlink",
  "~>": "symlink-relative",
  "~~>": "symlink-absolute"
};
const DEFAULT_TEMPLATE_PATH = "hardlink.md";
const TEMPLATE = `\`\`\`sh

NODE_OPTIONS= node bash/hardlink/hardlink.ts hardlink.md --gitignore .gitignore
NODE_OPTIONS= node bash/hardlink/hardlink.ts --help

\`\`\`

Arrows (spaces around the arrow are required):

- SOURCE ->|~>|~~> TARGET
- where SOURSE|TARGET can be ./test/log || "./test/log" || [whatever](./test/my file.log)
- \`->\` hardlink (files only)
- \`~>\` relative symlink (file or directory)
- \`~~>\` absolute symlink (file or directory)
- \`?\` right after the arrow (\`->?\`, \`~>?\`, \`~~>?\`): optional pair, skipped when SOURCE doesn't exist
- directories have to end with / in SOURCE

<!-- prettier-ignore-start -->
./lib/test.ts -> ./bin/test.ts
[label a](./lib/test.ts) ~> [label b](./bin/relative link.ts)
"./lib/test.ts" ~~> "./bin/absolute link.ts"
<!-- prettier-ignore-end -->
`;
function createTemplate(templatePath) {
  const raw = templatePath ?? DEFAULT_TEMPLATE_PATH;
  const resolved = path.resolve(process.cwd(), expandHome(raw));
  if (lstatOrNull(resolved) !== null) {
    fail(`Error: --template: path "${raw}" already exists, refusing to overwrite it: "${resolved}"`);
  }
  try {
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, TEMPLATE, { encoding: "utf-8", flag: "wx" });
  } catch (err) {
    fail(`Error: --template: cannot create "${resolved}": ${err.message}`);
  }
  return resolved;
}
function showHelp() {
  const helpText = `
Keeps path B linked to path A for every pair from a markdown config file.

Usage:
  NODE_OPTIONS= node bash/hardlink/hardlink.ts <path/to/config.md> [options]

  NODE_OPTIONS= node bash/hardlink/hardlink.ts ./config.md
  NODE_OPTIONS= node bash/hardlink/hardlink.ts ./config.md --pwd
  NODE_OPTIONS= node bash/hardlink/hardlink.ts ./config.md --pwd /custom/base/dir
  NODE_OPTIONS= node bash/hardlink/hardlink.ts ./config.md --gitignore ./path/to/.gitignore
  NODE_OPTIONS= node bash/hardlink/hardlink.ts ./config.md --unlink
  NODE_OPTIONS= node bash/hardlink/hardlink.ts ./config.md --aggressive
  NODE_OPTIONS= node bash/hardlink/hardlink.ts ./config.md --delete
  NODE_OPTIONS= node bash/hardlink/hardlink.ts --template                      # creates ./${DEFAULT_TEMPLATE_PATH} with example config
  NODE_OPTIONS= node bash/hardlink/hardlink.ts --template path/to/config.md    # creates example config under given path

Arrows (kind of link is always explicit):
  A -> B      hardlink           B is another name of file A (same inode). Files only, same filesystem only.
  A ~> B      relative symlink   B is a symlink with path to A relative to the directory of B.
  A ~~> B     absolute symlink   B is a symlink with absolute path to A.

  "?" right after the arrow (A ->? B, A ~>? B, A ~~>? B) makes the pair optional: it is skipped when path A
  doesn't exist. See "Optional pair" below.

File or directory (explicit too - decided by the end of path A, checked against the disk):
  path A without "/" at the end   A has to be a regular file
  path A with "/" at the end      A has to be a directory (only with ~> and ~~>)

    ./lib/test.ts -> ./bin/test.ts       hardlink to a file
    ./lib/test.ts ~> ./bin/test.ts       relative symlink to a file
    ./lib/test.ts ~~> ./bin/test.ts      absolute symlink to a file
    ./lib/ ~> ./bin/lib                  relative symlink to a directory
    ./lib/ ~~> ./bin/lib                 absolute symlink to a directory

  Errors:
    ./lib/ -> ./bin/lib                  hardlink to a directory is not possible - use ~> or ~~>
    ./lib -> ./bin/lib                   (lib is a directory) the same
    ./lib ~> ./bin/lib                   (lib is a directory) path A has to end with "/"
    ./lib/test.ts/ ~> ./bin/test.ts      (test.ts is a file) path A can't end with "/"
    ./lib/test.ts -> ./bin/              path B ends with "/" but path A doesn't

Config file format:
  One pair per line: <path A> <arrow> <path B> (spaces around the arrow are required).
  Paths can be in plain text, in quotes (paths with spaces) or in markdown link format [label](path).
  Tilde (~) expands to the current user's home directory.
  Lines which are not pairs (any other markdown, empty lines) are ignored.

  Pairs have to be inside of prettier ignore block (any number of blocks, any markdown around them):
    <!-- prettier-ignore-start -->
    ./lib/test.ts -> ./bin/test.ts
    <!-- prettier-ignore-end -->
  Otherwise prettier escapes characters like * and _ in paths (we*ird.txt -> we\\*ird.txt).
  Pair outside of a block, not closed block, end without start, start inside of opened block -> error.

  Example config.md:
    any markdown here (but not pairs)

    <!-- prettier-ignore-start -->
    [one](./lib/test.ts) -> [two](./bin/test.ts)
    [one](./node_modules/some_lib/test.ts) -> [two](somewhere else/test.ts)
    path/to/file.log -> [two](./bin/path/to/file2.log)
    [one](./test/ttt.sh) ~> ./test/ttt2.sh
    <!-- prettier-ignore-end -->

    any markdown between blocks (but not pairs)

    <!-- prettier-ignore-start -->
    "path/with/ spaces /file log.log" -> [two](./bin/path/with/ spaces /file log2.log)
    ~/.test/ttt.sh ~~> [in home user](./test/ttt2.sh)
    [lib dir](./lib/) ~> [link](./bin/lib)
    <!-- prettier-ignore-end -->

Options:
  --pwd                     Resolve paths relative to current working directory (process.cwd())
  --pwd <path>              Resolve paths relative to explicit <path> (also --pwd=<path>)
                            (default: paths are resolved relative to the directory of config.md)
  --gitignore <path>        Path to .gitignore to ensure every path B is ignored (also --gitignore=<path>)
  --unlink                  Turn file B of every hardlinked pair (->) back into independent copy of file A
                            (symlink pairs are skipped, cannot be used with --gitignore)
  --aggressive              Link like without it, but path B which is in the way is REPLACED instead of being
                            reported as an error: path A always wins, what was under path B is lost.
                            See "Aggressive (--aggressive)" below. Cannot be used with --unlink nor --delete.
  --delete                  Remove path B of every pair (file or symlink), nothing is linked.
                            See "Delete (--delete)" below. Cannot be used with --unlink, --aggressive nor --gitignore.
  --template [path]         Create example config under [path] (also --template=<path>) and exit.
                            Default path: ./${DEFAULT_TEMPLATE_PATH} (in current working directory).
                            Missing parent directories are created. Fails if the path already exists.
                            Cannot be used with config file nor with other options.
  --help, -h                Show this help page

  Unknown options and more than one config file are errors.

How it works:
  1. Validation of all pairs - nothing is changed, all errors are reported at once.
  2. Execution - only when there are no errors. Every line is printed with the action taken ("CHANGED" when
     something was changed on disk). Existing path B is replaced atomically, it is never missing.
  3. Update of gitignore (with --gitignore).

Hardlink (->) rules:
  - A has to exist, be a regular file and be readable.
  - B doesn't exist: parent directory (or nearest existing ancestor - missing directories are created) has to be
    a writable directory on the same filesystem as A (hardlinks cannot cross filesystems).
  - B is already a hardlink to A (same inode): skipped ("Already linked").
  - B is a file (or symlink to a file) with the same content as A: replaced with hardlink to A.
  - B has different content, is a broken symlink, is a directory, is on other filesystem -> error.

Symlink (~> and ~~>) rules:
  - A has to exist and be a regular file (or a directory when path A ends with "/").
  - B doesn't exist: symlink is created (missing parent directories too). Symlinks can cross filesystems.
  - B is a symlink exactly as expected: skipped ("Already linked").
  - B is a symlink resolving to A but in other form (relative vs absolute): replaced.
  - B is a symlink pointing elsewhere -> error (operator has to decide, nothing is touched).
  - File pair, B is a regular file with the same content as A (e.g. hardlink to A): replaced with symlink.
  - File pair, B is a regular file with different content -> error.
  - Directory pair, B is a real directory (no way to compare it with A) or a file -> error.

Aggressive (--aggressive):
  The same two phases, the same checks of path A, of the place for path B and of the filesystem. Only these
  cases stop being errors - path B is replaced (atomically) with the link and the line is marked "OVERWRITTEN":
  - hardlink pair: B is a file with different content, a file which is not readable, a broken symlink,
    a symlink leading to something which is not a regular file.
  - symlink pair: B is a symlink pointing elsewhere, a regular file with different content (or one which can't be
    compared), a regular file in a directory pair.
  Still an error with --aggressive: anything wrong with path A, B being a real directory (never removed), parent of B
  not writable, A and B on different filesystems (hardlink), path B used by two different pairs.
  Typical use: copies went stale because file A was replaced (saved through a temporary file, git checkout)
  instead of being written in place - hardlink broke and file B stayed with the old content.

Delete (--delete):
  Removes path B of every pair: regular file (also hardlink to A - file A stays), or symlink (the symlink itself,
  never what it points to). Path A is not checked and never touched. Parent directories are left in place.
  Validation first (nothing is removed when it fails): B is a real directory (remove it manually), B is the
  same file as A (it would remove the source), parent of B is not writable -> error.
  B which doesn't exist is fine ("Nothing to delete"). Run without --delete afterwards to link everything again.

Optional pair (->?, ~>?, ~~>?):
  For path A which exists only on some machines (e.g. config of an application which is not installed in CI).
  - A exists: exactly like the arrow without "?" - the same checks, the same errors.
  - A doesn't exist: the pair is skipped ("Skipped"), it is not an error. Path B is not checked and not touched,
    whatever is there (also with --aggressive).
  - With --gitignore path B of a skipped pair is still added, so gitignore is the same on every machine.
  - --unlink and --delete work like for the arrow without "?" (they never require path A).

Other safety nets:
  - The same path B used by two pairs with different path A or different arrow -> error.

Gitignore (--gitignore <path>):
  Every path B (relative to the directory of gitignore) is added to that file (if not already present).
  If the gitignore contains the block delimiters:
    # hardlink.ts vvv
    # hardlink.ts ^^^
  new entries are inserted inside this block. If either delimiter is missing, entries are appended to the end.
  Entry without "/" inside gets leading "/" (otherwise gitignore would match it on every level).
  Characters special for gitignore are escaped (\\ * ? [ leading # and !, trailing spaces).
  Symlink to a directory is added without trailing "/" (git sees symlink as a file).
  Path B outside of the directory of gitignore is an error.
`;
  console.log(helpText.trim());
  process.exit(1);
}
function expandHome(filePath) {
  if (filePath === "~") {
    return os.homedir();
  }
  if (filePath.startsWith("~/") || filePath.startsWith("~\\")) {
    return path.join(os.homedir(), filePath.slice(2));
  }
  return filePath;
}
function extractPathString(token) {
  let cleaned = token.trim();
  const mdMatch = cleaned.match(/^\[.*?\]\((.*)\)$/);
  if (mdMatch) {
    cleaned = mdMatch[1].trim();
  }
  if (cleaned.startsWith('"') && cleaned.endsWith('"') || cleaned.startsWith("'") && cleaned.endsWith("'")) {
    cleaned = cleaned.slice(1, -1);
  }
  return cleaned;
}
function parseArgs(args) {
  const options = {};
  let pwdFromNextArg = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--pwd") {
      const nextArg = args[i + 1];
      if (nextArg && !nextArg.startsWith("-")) {
        options.pwdOverride = nextArg;
        pwdFromNextArg = true;
        i++;
      } else {
        options.useCwd = true;
      }
    } else if (arg.startsWith("--pwd=")) {
      const value = arg.slice("--pwd=".length);
      if (value === "") {
        fail("Error: --pwd= requires a path (use --pwd alone for current working directory).");
      }
      options.pwdOverride = value;
      pwdFromNextArg = false;
    } else if (arg === "--unlink") {
      options.unlink = true;
    } else if (arg === "--aggressive") {
      options.aggressive = true;
    } else if (arg === "--delete") {
      options.delete = true;
    } else if (arg === "--template") {
      options.template = true;
      const nextArg = args[i + 1];
      if (nextArg && !nextArg.startsWith("-")) {
        options.templatePath = nextArg;
        i++;
      }
    } else if (arg.startsWith("--template=")) {
      const value = arg.slice("--template=".length);
      if (value === "") {
        fail(`Error: --template= requires a path (use --template alone for ./${DEFAULT_TEMPLATE_PATH}).`);
      }
      options.template = true;
      options.templatePath = value;
    } else if (arg === "--absolute-symlink-dir") {
      fail(
        `Error: Option "--absolute-symlink-dir" was removed - use "~~>" arrow in config file for absolute symlink ("~>" for relative one).`
      );
    } else if (arg === "--gitignore") {
      const nextArg = args[i + 1];
      if (nextArg && !nextArg.startsWith("-")) {
        options.gitignorePath = nextArg;
        i++;
      } else {
        fail("Error: --gitignore requires a file path argument.");
      }
    } else if (arg.startsWith("--gitignore=")) {
      const value = arg.slice("--gitignore=".length);
      if (value === "") {
        fail("Error: --gitignore requires a file path argument.");
      }
      options.gitignorePath = value;
    } else if (arg.startsWith("-")) {
      fail(`Error: Unknown option "${arg}" (use --help to list available options).`);
    } else if (options.configFile === void 0) {
      options.configFile = arg;
    } else {
      fail(`Error: Unexpected extra argument "${arg}" (config file already given: "${options.configFile}").`);
    }
  }
  if (options.configFile === void 0 && options.pwdOverride !== void 0 && pwdFromNextArg) {
    options.configFile = options.pwdOverride;
    options.pwdOverride = void 0;
    options.useCwd = true;
  }
  return options;
}
function resolveBaseDir(configFilePath, options) {
  if (options.pwdOverride) {
    const resolved = path.resolve(process.cwd(), expandHome(options.pwdOverride));
    return {
      baseDir: resolved,
      reason: `--pwd parameter with explicit path "${options.pwdOverride}"`
    };
  }
  if (options.useCwd) {
    return {
      baseDir: process.cwd(),
      reason: "--pwd flag using current working directory"
    };
  }
  const configDir = path.dirname(path.resolve(process.cwd(), expandHome(configFilePath)));
  return {
    baseDir: configDir,
    reason: `config.md location (${configDir})`
  };
}
function isReadable(p) {
  try {
    fs.accessSync(p, fs.constants.R_OK);
    return true;
  } catch {
    return false;
  }
}
function isWritable(p) {
  try {
    fs.accessSync(p, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}
function isWritableDir(p) {
  try {
    fs.accessSync(p, fs.constants.W_OK | fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}
function sameRealPath(a, b) {
  try {
    return fs.realpathSync(a) === fs.realpathSync(b);
  } catch {
    return false;
  }
}
function sameInode(a, b) {
  return a.dev === b.dev && a.ino === b.ino;
}
function findExistingAncestor(p) {
  let curr = path.resolve(p);
  while (!fs.existsSync(curr) && curr !== path.dirname(curr)) {
    curr = path.dirname(curr);
  }
  return curr;
}
function lstatOrNull(p) {
  try {
    return fs.lstatSync(p);
  } catch {
    return null;
  }
}
function validateMissingBParent(resolvedB, statA) {
  const parentB = path.dirname(resolvedB);
  const ancestor = findExistingAncestor(parentB);
  const statAncestor = fs.statSync(ancestor);
  if (!statAncestor.isDirectory()) {
    return `Parent path "${ancestor}" is not a directory`;
  }
  if (ancestor === parentB) {
    if (!isWritableDir(parentB)) {
      return `Parent directory "${parentB}" is not writable`;
    }
  } else {
    if (!isWritableDir(ancestor)) {
      return `Cannot create parent directory for "${resolvedB}": Directory "${ancestor}" is not writable.`;
    }
  }
  if (statA !== null && statAncestor.dev !== statA.dev) {
    return `File A and file B are on different filesystems (hardlinks cannot cross filesystems): file B would land on "${ancestor}"`;
  }
  return null;
}
function replaceAtomically(resolvedB, create) {
  const tmpB = `${resolvedB}.hardlink_tmp_${process.pid}`;
  fs.rmSync(tmpB, { force: true });
  create(tmpB);
  try {
    fs.renameSync(tmpB, resolvedB);
  } catch (err) {
    fs.rmSync(tmpB, { force: true });
    throw err;
  }
}
function sameContent(fileA, sizeA, fileB, sizeB) {
  if (sizeA !== sizeB) {
    return false;
  }
  return fs.readFileSync(fileA).equals(fs.readFileSync(fileB));
}
const MIXED_PAIR_ERROR = `Path B ends with "/" (directory) but path A doesn't - add "/" to the end of path A to link directories`;
function validateSymlinkPair(pair, aggressive = false) {
  const nameA = pair.isDir ? "Directory" : "File";
  const errA = (msg) => `${nameA} A [${pair.rawA}] error:
   ${msg}`;
  const errB = (msg) => `Symlink B [${pair.rawB}] error:
   ${msg}`;
  if (!pair.isDir && pair.rawB.endsWith("/")) {
    return errB(MIXED_PAIR_ERROR);
  }
  if (!fs.existsSync(pair.resolvedA)) {
    return errA(`${nameA} does not exist: "${pair.resolvedA}"`);
  }
  const statA = fs.statSync(pair.resolvedA);
  if (pair.isDir) {
    if (!statA.isDirectory()) {
      return errA(`Path is not a directory (path A ends with "/"): "${pair.resolvedA}"`);
    }
  } else {
    if (statA.isDirectory()) {
      return errA(
        `Path is a directory but path A doesn't end with "/" - add "/" to the end of path A to link a directory: "${pair.resolvedA}"`
      );
    }
    if (!statA.isFile()) {
      return errA(`Path is not a regular file: "${pair.resolvedA}"`);
    }
  }
  const lstatB = lstatOrNull(pair.resolvedB);
  if (lstatB === null) {
    const parentError = validateMissingBParent(pair.resolvedB, null);
    if (parentError === null) {
      return null;
    }
    return errB(parentError);
  }
  const parentB = path.dirname(pair.resolvedB);
  if (lstatB.isSymbolicLink()) {
    const current = fs.readlinkSync(pair.resolvedB);
    if (current === pair.symlinkTarget) {
      return null;
    }
    if (path.resolve(parentB, current) === pair.resolvedA || sameRealPath(pair.resolvedB, pair.resolvedA)) {
      if (isWritableDir(parentB)) {
        return null;
      }
      return errB(`Parent directory "${parentB}" is not writable (needed to replace symlink B)`);
    }
    if (!aggressive) {
      return errB(`Symlink points to "${current}" but expected "${pair.symlinkTarget}" (path A: "${pair.resolvedA}")`);
    }
    if (!isWritableDir(parentB)) {
      return errB(`Parent directory "${parentB}" is not writable (needed to replace symlink B)`);
    }
    pair.overwritten = `Symlink B pointed to "${current}" instead of "${pair.symlinkTarget}"`;
    return null;
  }
  if (lstatB.isDirectory()) {
    return errB(
      `Path is a real directory, not a symlink - no way to compare it with path A, remove it manually if it should become a symlink: "${pair.resolvedB}"`
    );
  }
  if (!pair.isDir && lstatB.isFile()) {
    let overwritten;
    if (!sameInode(statA, lstatB)) {
      if (!isReadable(pair.resolvedA)) {
        if (!aggressive) {
          return errA(`File is not readable (needed to compare it with file B): "${pair.resolvedA}"`);
        }
        overwritten = `Path B was a regular file and its content could not be compared with file A`;
      } else if (!isReadable(pair.resolvedB)) {
        if (!aggressive) {
          return errB(`File is not readable: "${pair.resolvedB}"`);
        }
        overwritten = `Path B was a regular file and its content could not be compared with file A`;
      } else if (!sameContent(pair.resolvedA, statA.size, pair.resolvedB, lstatB.size)) {
        if (!aggressive) {
          return errB(
            `Path is a regular file and its content does not match content of file A (it would be replaced with symlink): "${pair.resolvedB}"`
          );
        }
        overwritten = `Path B was a regular file and its content did not match content of file A`;
      }
    }
    if (!isWritableDir(parentB)) {
      return errB(`Parent directory "${parentB}" is not writable (needed to replace file B with symlink)`);
    }
    pair.overwritten = overwritten;
    return null;
  }
  if (aggressive && lstatB.isFile()) {
    if (!isWritableDir(parentB)) {
      return errB(`Parent directory "${parentB}" is not writable (needed to replace file B with symlink)`);
    }
    pair.overwritten = `Path B was a regular file, not a symlink`;
    return null;
  }
  return errB(`Path exists but is not a symlink: "${pair.resolvedB}"`);
}
function executeSymlinkPair(pair, changedLabel) {
  const lstatB = lstatOrNull(pair.resolvedB);
  const type = pair.isDir ? "dir" : "file";
  let changed = true;
  if (lstatB === null) {
    fs.mkdirSync(path.dirname(pair.resolvedB), { recursive: true });
    fs.symlinkSync(pair.symlinkTarget, pair.resolvedB, type);
    console.log(`   ${changedLabel}: Created symlink B -> "${pair.symlinkTarget}"`);
  } else if (lstatB.isSymbolicLink()) {
    const current = fs.readlinkSync(pair.resolvedB);
    if (current === pair.symlinkTarget) {
      console.log(`   Already linked (symlink B -> "${current}")`);
      changed = false;
    } else {
      replaceAtomically(pair.resolvedB, (tmpB) => fs.symlinkSync(pair.symlinkTarget, tmpB, type));
      console.log(`   ${changedLabel}: Replaced symlink B "${current}" -> "${pair.symlinkTarget}"`);
    }
  } else {
    replaceAtomically(pair.resolvedB, (tmpB) => fs.symlinkSync(pair.symlinkTarget, tmpB, type));
    console.log(`   ${changedLabel}: Replaced file B with symlink B -> "${pair.symlinkTarget}"`);
  }
  console.log(`   (B resolves to: ${fs.realpathSync(pair.resolvedB)}, path A: ${fs.realpathSync(pair.resolvedA)})`);
  return changed;
}
function validateFilePair(pair, aggressive = false) {
  const errA = (msg) => `File A [${pair.rawA}] error:
   ${msg}`;
  const errB = (msg) => `File B [${pair.rawB}] error:
   ${msg}`;
  if (pair.isDir) {
    return `Directory A [${pair.rawA}] error:
   Hardlink ("->") to a directory is not possible - use "~>" (relative symlink) or "~~>" (absolute symlink)`;
  }
  if (pair.rawB.endsWith("/")) {
    return errB(MIXED_PAIR_ERROR);
  }
  if (!fs.existsSync(pair.resolvedA)) {
    return errA(`File does not exist: "${pair.resolvedA}"`);
  }
  const statA = fs.statSync(pair.resolvedA);
  if (statA.isDirectory()) {
    return errA(
      `Path is a directory - hardlink ("->") to a directory is not possible, use symlink: "dir/ ~> link" or "dir/ ~~> link" (path A of a directory has to end with "/"): "${pair.resolvedA}"`
    );
  }
  if (!statA.isFile()) {
    return errA(`Path is not a regular file: "${pair.resolvedA}"`);
  }
  if (!isReadable(pair.resolvedA)) {
    return errA(`File is not readable: "${pair.resolvedA}"`);
  }
  const lstatB = lstatOrNull(pair.resolvedB);
  if (lstatB === null) {
    const parentError = validateMissingBParent(pair.resolvedB, statA);
    return parentError === null ? null : errB(parentError);
  }
  const isSymlinkB = lstatB.isSymbolicLink();
  let overwritten;
  let statB = null;
  try {
    statB = fs.statSync(pair.resolvedB);
  } catch (err) {
    if (!isSymlinkB) {
      return errB(`Cannot access path: "${pair.resolvedB}": ${err.message}`);
    }
    if (!aggressive) {
      return errB(
        `Path is a broken symlink (points to "${fs.readlinkSync(pair.resolvedB)}"), remove it manually: "${pair.resolvedB}"`
      );
    }
    overwritten = `Path B was a broken symlink (pointed to "${fs.readlinkSync(pair.resolvedB)}")`;
  }
  if (statB !== null) {
    if (!statB.isFile()) {
      if (!aggressive || !isSymlinkB) {
        return errB(`Path is not a regular file: "${pair.resolvedB}"`);
      }
      overwritten = `Path B was a symlink leading to something which is not a regular file (pointed to "${fs.readlinkSync(
        pair.resolvedB
      )}")`;
    } else {
      if (!isSymlinkB && sameInode(statA, statB)) {
        return null;
      }
      if (!isReadable(pair.resolvedB)) {
        if (!aggressive) {
          return errB(`File is not readable: "${pair.resolvedB}"`);
        }
        overwritten = `File B was not readable (its content was not compared with file A)`;
      }
    }
  }
  const parentOfB = path.dirname(pair.resolvedB);
  if (!isWritableDir(parentOfB)) {
    return errB(`Parent directory "${parentOfB}" is not writable (needed to replace file B)`);
  }
  if (statA.dev !== lstatB.dev) {
    return errB(
      `File A and file B are on different filesystems (hardlinks cannot cross filesystems): "${pair.resolvedA}" vs "${pair.resolvedB}"`
    );
  }
  if (overwritten === void 0 && statB !== null && !sameContent(pair.resolvedA, statA.size, pair.resolvedB, statB.size)) {
    if (!aggressive) {
      return errB(`Content of file B does not match content of file A`);
    }
    overwritten = `Content of file B did not match content of file A`;
  }
  pair.overwritten = overwritten;
  return null;
}
function executeFilePair(pair, changedLabel) {
  const statA = fs.statSync(pair.resolvedA);
  const lstatB = lstatOrNull(pair.resolvedB);
  if (lstatB !== null) {
    if (!lstatB.isSymbolicLink() && sameInode(statA, lstatB)) {
      console.log(`   Already linked (inode A: ${statA.ino}, inode B: ${lstatB.ino})`);
      return false;
    }
    replaceAtomically(pair.resolvedB, (tmpB) => fs.linkSync(pair.resolvedA, tmpB));
    const newStatB2 = fs.lstatSync(pair.resolvedB);
    const what = lstatB.isSymbolicLink() ? "symlink B" : "file B";
    console.log(
      `   ${changedLabel}: Replaced ${what} with hardlink to file A (inode A: ${statA.ino}, inode B: ${newStatB2.ino})`
    );
    return true;
  }
  fs.mkdirSync(path.dirname(pair.resolvedB), { recursive: true });
  fs.linkSync(pair.resolvedA, pair.resolvedB);
  const newStatB = fs.lstatSync(pair.resolvedB);
  console.log(
    `   ${changedLabel}: Created hardlink from file A to file B (inode A: ${statA.ino}, inode B: ${newStatB.ino})`
  );
  return true;
}
function deletePairs(pairs, deletedLabel) {
  const errors = [];
  for (const pair of pairs) {
    const labelB = pair.kind === "hardlink" ? "File B" : "Symlink B";
    const errB = (msg) => `${labelB} [${pair.rawB}] error:
   ${msg}`;
    const lstatB = lstatOrNull(pair.resolvedB);
    if (lstatB === null) {
      continue;
    }
    if (pair.resolvedB === pair.resolvedA || !lstatB.isSymbolicLink() && sameRealPath(pair.resolvedA, pair.resolvedB)) {
      errors.push(errB(`Path B is the same file as path A - deleting it would delete the source: "${pair.resolvedB}"`));
      continue;
    }
    if (lstatB.isDirectory()) {
      errors.push(
        errB(
          `Path is a real directory - --delete removes only files and symlinks, remove it manually: "${pair.resolvedB}"`
        )
      );
      continue;
    }
    const parentB = path.dirname(pair.resolvedB);
    if (!isWritableDir(parentB)) {
      errors.push(errB(`Parent directory "${parentB}" is not writable (needed to delete path B)`));
    }
  }
  if (errors.length > 0) {
    fail(errors.join("\n\n") + "\n");
  }
  for (const pair of pairs) {
    console.log(`
${pair.rawLine}`);
    const lstatB = lstatOrNull(pair.resolvedB);
    if (lstatB === null) {
      console.log(`   Nothing to delete (path B does not exist)`);
      continue;
    }
    try {
      fs.unlinkSync(pair.resolvedB);
    } catch (err) {
      fail(
        `Error: failed on line "${pair.rawLine.trim()}": ${err.message}
   Lines above were already processed, this line and lines below were not.`
      );
    }
    console.log(`   ${deletedLabel}: Removed ${lstatB.isSymbolicLink() ? "symlink B" : "file B"}`);
  }
}
function unlinkPairs(pairs, unlinkedLabel) {
  let failures = 0;
  for (const pair of pairs) {
    if (pair.kind !== "hardlink" || pair.isDir) {
      continue;
    }
    let statA;
    try {
      statA = fs.statSync(pair.resolvedA);
    } catch {
      continue;
    }
    const lstatB = lstatOrNull(pair.resolvedB);
    if (lstatB === null || !statA.isFile() || !lstatB.isFile()) {
      continue;
    }
    if (!sameInode(statA, lstatB)) {
      continue;
    }
    const tempPath = `${pair.resolvedB}.unlink_tmp_${process.pid}_${Math.random().toString(36).slice(2)}`;
    try {
      fs.copyFileSync(pair.resolvedA, tempPath);
      fs.renameSync(tempPath, pair.resolvedB);
      const newStatB = fs.statSync(pair.resolvedB);
      console.log(`
${pair.rawLine}`);
      console.log(
        `   ${unlinkedLabel}: Disconnected hardlink, preserved independent file B (inode A: ${statA.ino}, inode B: ${newStatB.ino})`
      );
    } catch (err) {
      fs.rmSync(tempPath, { force: true });
      failures++;
      console.error(`Error unlinking "${pair.resolvedB}": ${err.message}`);
    }
  }
  return failures;
}
function toGitignoreEntry(gitignoreDir, resolvedB) {
  const rel = path.relative(gitignoreDir, resolvedB).split(path.sep).join("/");
  if (rel === "" || rel === ".." || rel.startsWith("../") || path.isAbsolute(rel)) {
    return null;
  }
  let entry = rel.replace(/[\\*?[]/g, "\\$&").replace(/ +$/, (spaces) => "\\ ".repeat(spaces.length));
  if (!entry.includes("/")) {
    entry = `/${entry}`;
  } else if (entry.startsWith("#") || entry.startsWith("!")) {
    entry = `\\${entry}`;
  }
  return entry;
}
const BLOCK_START = "<!-- prettier-ignore-start -->";
const BLOCK_END = "<!-- prettier-ignore-end -->";
function parseConfigFile(content, baseDir) {
  const lines = content.split(/\r?\n/);
  const pairs = [];
  const blockErrors = [];
  let blockOpenedAt = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNumber = i + 1;
    const trimmed = line.trim();
    if (trimmed === "") {
      continue;
    }
    if (trimmed === BLOCK_START) {
      if (blockOpenedAt === 0) {
        blockOpenedAt = lineNumber;
      } else {
        blockErrors.push(
          `line ${lineNumber}: ${BLOCK_START} inside of the block opened in line ${blockOpenedAt} (missing ${BLOCK_END}?)`
        );
      }
      continue;
    }
    if (trimmed === BLOCK_END) {
      if (blockOpenedAt === 0) {
        blockErrors.push(`line ${lineNumber}: ${BLOCK_END} without ${BLOCK_START} above it`);
      } else {
        blockOpenedAt = 0;
      }
      continue;
    }
    const match = trimmed.match(/^(.*?)\s+(->|~>|~~>)(\?)?\s+(.*)$/);
    if (match) {
      if (blockOpenedAt === 0) {
        blockErrors.push(`line ${lineNumber}: pair outside of the block: ${trimmed}`);
        continue;
      }
      const rawA = extractPathString(match[1]);
      const optional = match[3] === "?";
      const arrow = `${match[2]}${optional ? "?" : ""}`;
      const rawB = extractPathString(match[4]);
      const expandedA = expandHome(rawA);
      const expandedB = expandHome(rawB);
      const resolvedA = path.resolve(baseDir, expandedA);
      const resolvedB = path.resolve(baseDir, expandedB);
      const kind = ARROWS[match[2]];
      const isDir = rawA.endsWith("/");
      let symlinkTarget = "";
      if (kind === "symlink-absolute") {
        symlinkTarget = resolvedA;
      } else if (kind === "symlink-relative") {
        symlinkTarget = path.relative(path.dirname(resolvedB), resolvedA) || ".";
      }
      pairs.push({
        rawLine: line,
        rawA,
        rawB,
        resolvedA,
        resolvedB,
        arrow,
        optional,
        kind,
        isDir,
        symlinkTarget
      });
    }
  }
  if (blockOpenedAt !== 0) {
    blockErrors.push(`line ${blockOpenedAt}: block opened here is never closed (missing ${BLOCK_END})`);
  }
  if (blockErrors.length > 0) {
    fail(
      `Error: config file: pairs have to be inside of ${BLOCK_START} ... ${BLOCK_END} block (otherwise prettier escapes characters like * and _ in paths):
   ${blockErrors.join(
        "\n   "
      )}`
    );
  }
  return pairs;
}
function updateGitignore(gitignoreFilePath, relativePathsToAdd) {
  let content = "";
  if (fs.existsSync(gitignoreFilePath)) {
    content = fs.readFileSync(gitignoreFilePath, "utf-8");
  }
  const startMarker = "# hardlink.ts vvv";
  const endMarker = "# hardlink.ts ^^^";
  const lines = content.split(/\r?\n/);
  const startIndex = lines.findIndex((l) => l.trim() === startMarker);
  const endIndex = lines.findIndex((l) => l.trim() === endMarker);
  const hasDelimiters = startIndex !== -1 && endIndex !== -1 && startIndex < endIndex;
  const added = [];
  relativePathsToAdd = [...new Set(relativePathsToAdd)];
  if (hasDelimiters) {
    const insideLines = lines.slice(startIndex + 1, endIndex).map((l) => l.trim());
    const toInsert = [];
    for (const relPath of relativePathsToAdd) {
      if (!insideLines.includes(relPath.trim())) {
        toInsert.push(relPath);
        added.push(relPath);
      }
    }
    if (toInsert.length > 0) {
      lines.splice(endIndex, 0, ...toInsert);
      fs.writeFileSync(gitignoreFilePath, lines.join("\n"), "utf-8");
      return { changed: true, added };
    }
    return { changed: false, added: [] };
  } else {
    const existingLines = lines.map((l) => l.trim());
    const toAppend = [];
    for (const relPath of relativePathsToAdd) {
      if (!existingLines.includes(relPath.trim())) {
        toAppend.push(relPath);
        added.push(relPath);
      }
    }
    if (toAppend.length > 0) {
      let newContent = content;
      if (newContent.length > 0 && !newContent.endsWith("\n")) {
        newContent += "\n";
      }
      newContent += toAppend.join("\n") + "\n";
      fs.writeFileSync(gitignoreFilePath, newContent, "utf-8");
      return { changed: true, added };
    }
    return { changed: false, added: [] };
  }
}
async function run(args) {
  const options = parseArgs(args);
  if (options.template && !options.help) {
    if (options.configFile !== void 0 || options.unlink || options.aggressive || options.delete || options.gitignorePath !== void 0 || options.pwdOverride !== void 0 || options.useCwd) {
      fail(
        "Error: --template cannot be used together with config file nor with other options (usage: --template [path])."
      );
    }
    const created = createTemplate(options.templatePath);
    console.log(`Created example config: "${created}"`);
    return;
  }
  if (options.help || !options.configFile) {
    showHelp();
  }
  if (options.unlink && options.gitignorePath) {
    fail("Error: --unlink flag cannot be used together with --gitignore flag.");
  }
  if (options.delete && (options.unlink || options.aggressive || options.gitignorePath)) {
    fail("Error: --delete flag cannot be used together with --unlink, --aggressive nor --gitignore flag.");
  }
  if (options.aggressive && options.unlink) {
    fail("Error: --aggressive flag cannot be used together with --unlink flag.");
  }
  const rawConfigPath = options.configFile;
  const configPath = path.resolve(process.cwd(), expandHome(rawConfigPath));
  const { baseDir, reason } = resolveBaseDir(rawConfigPath, options);
  console.log(`Resolved paths relative to: ${baseDir} (reason: ${reason})`);
  let resolvedGitignore;
  if (options.gitignorePath) {
    resolvedGitignore = path.resolve(process.cwd(), expandHome(options.gitignorePath));
    if (!fs.existsSync(resolvedGitignore)) {
      fail(`Error: Gitignore file "${options.gitignorePath}" does not exist: "${resolvedGitignore}"`);
    }
    const gitignoreStat = fs.statSync(resolvedGitignore);
    if (!gitignoreStat.isFile()) {
      fail(`Error: Gitignore path "${options.gitignorePath}" is not a file: "${resolvedGitignore}"`);
    }
    if (!isWritable(resolvedGitignore)) {
      fail(`Error: Gitignore file "${resolvedGitignore}" is not writable.`);
    }
  }
  if (!fs.existsSync(configPath)) {
    fail(`Error: Config file "${rawConfigPath}" does not exist.`);
  }
  let configStat;
  try {
    configStat = fs.statSync(configPath);
  } catch (err) {
    fail(`Error: Cannot access config file "${rawConfigPath}": ${err.message}`);
  }
  if (!configStat.isFile()) {
    fail(`Error: Config path "${rawConfigPath}" is not a file.`);
  }
  if (!isReadable(configPath)) {
    fail(`Error: Config file "${rawConfigPath}" is not readable.`);
  }
  const content = fs.readFileSync(configPath, "utf-8");
  const pairs = parseConfigFile(content, baseDir);
  const isTTY = process.stdout.isTTY;
  const green = isTTY ? "\x1B[32m" : "";
  const reset = isTTY ? "\x1B[0m" : "";
  if (options.unlink) {
    const failures = unlinkPairs(pairs, `${green}UNLINKED${reset}`);
    if (failures > 0) {
      fail(`Error: failed to unlink ${failures} pair(s) - see errors above.`);
    }
    return;
  }
  if (options.delete) {
    deletePairs(pairs, `${green}DELETED${reset}`);
    return;
  }
  const errors = [];
  const gitignoreEntries = [];
  const seenB = /* @__PURE__ */ new Map();
  for (const pair of pairs) {
    const isHardlink = pair.kind === "hardlink";
    const labelB = isHardlink ? "File B" : "Symlink B";
    const first = seenB.get(pair.resolvedB);
    if (first === void 0) {
      seenB.set(pair.resolvedB, pair);
    } else if (first.resolvedA !== pair.resolvedA || first.isDir !== pair.isDir || first.kind !== pair.kind) {
      errors.push(
        `${labelB} [${pair.rawB}] error:
   Path B is used by more than one pair with different path A or different arrow: [${first.rawA} ${first.arrow}] and [${pair.rawA} ${pair.arrow}]: "${pair.resolvedB}"`
      );
      continue;
    }
    if (pair.optional && !fs.existsSync(pair.resolvedA)) {
      pair.skipped = true;
    } else {
      const pairError = isHardlink ? validateFilePair(pair, options.aggressive) : validateSymlinkPair(pair, options.aggressive);
      if (pairError !== null) {
        errors.push(pairError);
        continue;
      }
    }
    if (resolvedGitignore) {
      const entry = toGitignoreEntry(path.dirname(resolvedGitignore), pair.resolvedB);
      if (entry === null) {
        errors.push(
          `${labelB} [${pair.rawB}] error:
   Path is outside of the directory of gitignore file "${resolvedGitignore}" - gitignore cannot ignore it: "${pair.resolvedB}"`
        );
        continue;
      }
      gitignoreEntries.push(entry);
    }
  }
  if (errors.length > 0) {
    fail(errors.join("\n\n") + "\n");
  }
  for (const pair of pairs) {
    console.log(`
${pair.rawLine}`);
    if (pair.skipped) {
      console.log(`   Skipped: optional pair ("${pair.arrow}"), path A does not exist: "${pair.resolvedA}"`);
      continue;
    }
    try {
      const changed = pair.kind === "hardlink" ? executeFilePair(pair, `${green}CHANGED${reset}`) : (
        // symlink pair - symlink B -> A
        executeSymlinkPair(pair, `${green}CHANGED${reset}`)
      );
      if (changed && pair.overwritten !== void 0) {
        console.log(`   ${green}OVERWRITTEN${reset}: ${pair.overwritten}`);
      }
    } catch (err) {
      fail(
        `Error: failed on line "${pair.rawLine.trim()}": ${err.message}
   Lines above were already processed, this line and lines below were not.`
      );
    }
  }
  if (resolvedGitignore) {
    console.log(`
Gitignore check: "${resolvedGitignore}"`);
    const { changed, added } = updateGitignore(resolvedGitignore, gitignoreEntries);
    if (changed) {
      console.log(`   ${green}CHANGED${reset}: Added to gitignore:`);
      for (const entry of added) {
        console.log(`      + ${entry}`);
      }
    } else {
      console.log(`   No changes: all target paths already present in gitignore`);
    }
  }
}
function isMain() {
  if (!process.argv[1]) {
    return false;
  }
  const self = fileURLToPath(import.meta.url);
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(self);
  } catch {
    return path.resolve(process.argv[1]) === self;
  }
}
if (isMain()) {
  run(process.argv.slice(2)).catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
export {
  HardlinkError,
  createTemplate,
  expandHome,
  extractPathString,
  parseArgs,
  parseConfigFile,
  resolveBaseDir,
  run,
  showHelp,
  toGitignoreEntry,
  updateGitignore
};
