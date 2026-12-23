# MCP Inspection Checklist

## 1. What server did I inspect?
Filesystem MCP server (official reference), stdio transport, configured in VS Code
or a local client config. It exposes only a chosen directory.

## 2. Tools it exposes
| tool | arguments | mutates? | permission needed |
|---|---|---|---|
| list_directory | path | no | read access to allowed dir |
| read_file | path | no | read access to allowed dir |
| search_files | pattern, path | no | read access to allowed dir |

(Exact tool names depend on the server version — record what you observe.)

## 3. Resources it exposes
Whatever the server advertises via `resources/list`; capability discovery is dynamic,
not assumed.

## 4. What can it see / touch?
Only the directory explicitly passed as its root. It cannot see the rest of the disk
unless the configuration says so. MCP is a protocol, not a sandbox.

## 5. One call I made, with result
`read_file` on a sample note returned its text. The call appears in the client's
tool log.

## 6. One thing that surprised me
The server announces its capabilities at initialize; the client chooses what to
expose to the model.

## 7. One trust-boundary concern
A tool that can write or run shell commands must never be reachable by untrusted
ticket text without an explicit human approval step.
