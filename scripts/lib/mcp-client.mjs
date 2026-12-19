// Minimal Model Context Protocol client over stdio (newline-delimited JSON-RPC 2.0).
// Used by the build pipeline to call the Scryfall MCP server's tools.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

export class McpStdioClient {
  constructor(command, args = [], { env = {}, cwd } = {}) {
    this.proc = spawn(command, args, { cwd, env: { ...process.env, ...env }, stdio: ['pipe', 'pipe', 'pipe'] });
    this.nextId = 1;
    this.pending = new Map();
    this.stderr = '';
    this.proc.stderr.on('data', (d) => { this.stderr = (this.stderr + d).slice(-4000); });
    createInterface({ input: this.proc.stdout }).on('line', (line) => {
      let msg;
      try { msg = JSON.parse(line); } catch { return; }
      if (msg.id != null && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(`${msg.error.code}: ${msg.error.message}`)) : resolve(msg.result);
      }
    });
    this.proc.on('exit', (code) => {
      for (const { reject } of this.pending.values()) reject(new Error(`MCP server exited (${code}). ${this.stderr}`));
      this.pending.clear();
    });
  }

  request(method, params = {}, timeoutMs = 120000) {
    const id = this.nextId++;
    this.proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { this.pending.delete(id); reject(new Error(`MCP timeout: ${method}`)); }, timeoutMs);
      this.pending.set(id, { resolve: (v) => { clearTimeout(t); resolve(v); }, reject: (e) => { clearTimeout(t); reject(e); } });
    });
  }

  notify(method, params = {}) {
    this.proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');
  }

  async initialize() {
    const result = await this.request('initialize', {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'mtg-lore-encyclopedia-build', version: '0.1.0' },
    });
    this.notify('notifications/initialized');
    this.serverInfo = result.serverInfo;
    return result;
  }

  listTools() { return this.request('tools/list'); }

  async callTool(name, args) {
    const res = await this.request('tools/call', { name, arguments: args });
    const text = (res.content ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
    if (res.isError) throw new Error(`Tool ${name} failed: ${text.slice(0, 500)}`);
    return text;
  }

  close() { this.proc.stdin.end(); this.proc.kill(); }
}
