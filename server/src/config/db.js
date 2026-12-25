const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');

// Ordered DNS fallback groups used only when a mongodb+srv:// SRV lookup fails
const DEFAULT_DNS_FALLBACK_GROUPS = [
  ['1.1.1.1', '1.0.0.1'], // Cloudflare DNS
  ['8.8.8.8', '8.8.4.4'], // Google Public DNS
  ['9.9.9.9', '149.112.112.112'], // Quad9 DNS
];

const DNS_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ETIMEOUT',
  'ESERVFAIL',
  'EREFUSED',
  'EAI_AGAIN',
  'ENOTFOUND',
  'EBADRESP',
  'ENODATA',
]);

// Fatal resolver transport errors (TXT absence is allowed, transport failure is not)
const DNS_TRANSPORT_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ETIMEOUT',
  'ESERVFAIL',
  'EREFUSED',
  'EAI_AGAIN',
]);

let isConnected = false;
let listenersAttached = false;

/**
 * Extracts only the hostname from a mongodb+srv:// URI without ever exposing credentials.
 */
const extractSrvHostname = (uri) => {
  if (typeof uri !== 'string' || !uri.trim().toLowerCase().startsWith('mongodb+srv://')) {
    return null;
  }
  try {
    const parsed = new URL(uri.trim());
    return parsed.hostname || null;
  } catch {
    return null;
  }
};

/**
 * Masks any embedded credentials if a URI string ever appears in a message.
 */
const redactUri = (text) => {
  if (!text) return '';
  return String(text).replace(/(mongodb(?:\+srv)?:\/\/)([^@\s]+@)/gi, '$1***:***@');
};

const isSrvDnsError = (err) => {
  if (!err) return false;
  const msg = String(err.message || '');
  const code = String(err.code || '').toUpperCase();
  return (
    msg.includes('querySrv') ||
    msg.includes('queryTxt') ||
    msg.includes('_mongodb._tcp.') ||
    DNS_ERROR_CODES.has(code)
  );
};

/**
 * Tests SRV (and optionally TXT) lookup using a fast-failing Resolver so
 * unreachable fallback DNS servers don't stall startup for minutes.
 */
const testSrvResolution = async (hostname, servers = null) => {
  const resolver = new dns.promises.Resolver({ timeout: 2500, tries: 1 });
  if (Array.isArray(servers) && servers.length > 0) {
    resolver.setServers(servers);
  }

  const srvRecord = `_mongodb._tcp.${hostname}`;
  const records = await resolver.resolveSrv(srvRecord);
  if (!Array.isArray(records) || records.length === 0) {
    const err = new Error(`No SRV records returned for ${srvRecord}`);
    err.code = 'ENODATA';
    throw err;
  }

  try {
    await resolver.resolveTxt(hostname);
  } catch (txtErr) {
    // Some deployments omit TXT records; only fail on resolver transport issues
    if (DNS_TRANSPORT_ERROR_CODES.has(String(txtErr.code || '').toUpperCase())) {
      throw txtErr;
    }
  }

  return records;
};

/**
 * Ensures Node.js can resolve MongoDB Atlas SRV records without changing OS/Wi-Fi DNS settings.
 * Probes current system DNS first (unless DNS_SERVERS is explicitly set), then applies reliable
 * public DNS resolver fallbacks via dns.setServers().
 */
const ensureSrvDnsResolution = async (uri, { log = env.NODE_ENV !== 'test' } = {}) => {
  const hostname = extractSrvHostname(uri);
  if (!hostname) {
    return { usedFallback: false, servers: dns.getServers(), hostname: null };
  }

  if (typeof dns.setDefaultResultOrder === 'function') {
    dns.setDefaultResultOrder('ipv4first');
  }

  const originalServers = dns.getServers();
  const candidates = [];

  // 1. Honor explicit DNS_SERVERS from environment first if provided
  if (Array.isArray(env.DNS_SERVERS) && env.DNS_SERVERS.length > 0) {
    candidates.push({ label: 'configured DNS_SERVERS', servers: env.DNS_SERVERS });
  } else {
    // 2. Try existing system DNS first so working networks need zero override
    candidates.push({ label: 'system DNS', servers: originalServers, keepExisting: true });
  }

  // 3. Add reliable public DNS resolver fallback groups
  DEFAULT_DNS_FALLBACK_GROUPS.forEach((servers) => {
    candidates.push({ label: servers.join(', '), servers });
  });

  // Ensure original servers are tried as a last resort if DNS_SERVERS was set and failed
  if (Array.isArray(env.DNS_SERVERS) && env.DNS_SERVERS.length > 0 && originalServers.length > 0) {
    candidates.push({ label: 'system DNS', servers: originalServers, keepExisting: true });
  }

  let lastError = null;
  for (const candidate of candidates) {
    try {
      await testSrvResolution(hostname, candidate.keepExisting ? null : candidate.servers);
      if (!candidate.keepExisting) {
        dns.setServers(candidate.servers);
        if (log) {
          console.log(
            `[MongoDB] Resolved SRV records for ${hostname} using DNS servers: ${candidate.servers.join(', ')}`
          );
        }
      }
      return {
        usedFallback: !candidate.keepExisting,
        servers: candidate.keepExisting ? originalServers : candidate.servers,
        hostname,
      };
    } catch (err) {
      lastError = err;
      if (log && candidate.keepExisting && isSrvDnsError(err)) {
        console.warn(
          `[MongoDB] System DNS failed SRV lookup for ${hostname} (${err.code || err.message}). Trying fallback DNS resolvers...`
        );
      }
    }
  }

  // Keep the primary reliable public DNS pair active if all probes failed
  const defaultCombined = DEFAULT_DNS_FALLBACK_GROUPS.flat().slice(0, 4);
  try {
    dns.setServers(defaultCombined);
  } catch {
    // ignore invalid fallback assignment
  }

  const err = new Error(
    `Unable to resolve MongoDB Atlas SRV record (_mongodb._tcp.${hostname}) using system or fallback DNS resolvers. Last error: ${redactUri(lastError?.message || 'Unknown DNS error')}`
  );
  err.code = lastError?.code || 'ECONNREFUSED';
  throw err;
};

/**
 * Produces a clear, credential-safe, actionable MongoDB connection error message.
 */
const formatConnectionError = (err, uri = '') => {
  const hostname = extractSrvHostname(uri);
  const rawMessage = redactUri(err?.message || 'Unknown database connection error');
  const code = String(err?.code || '').toUpperCase();

  if (isSrvDnsError(err)) {
    const srvTarget = hostname ? `_mongodb._tcp.${hostname}` : 'your Atlas cluster SRV record';
    return (
      `MongoDB Atlas DNS SRV lookup failed for ${srvTarget} (${code || 'DNS_ERROR'}). ` +
      `All Node.js DNS resolver fallbacks (Cloudflare 1.1.1.1, Google 8.8.8.8, Quad9 9.9.9.9) failed. ` +
      `Your network or firewall may be blocking outbound DNS (UDP/TCP port 53) to public resolvers. ` +
      `You can set custom resolvers via DNS_SERVERS in server/.env, or use Atlas's standard (non-SRV) mongodb:// connection string. ` +
      `Details: ${rawMessage}`
    );
  }

  if (code === '18' || code === '8000' || /bad auth|authentication failed/i.test(rawMessage)) {
    return (
      `MongoDB authentication failed. Verify the database username and password in server/.env (and URL-encode special characters in the password). ` +
      `Details: ${rawMessage}`
    );
  }

  if (/ip.*whitelist|not allowed to connect|econnreset|etimedout/i.test(rawMessage) || err?.name === 'MongooseServerSelectionError') {
    return (
      `Unable to reach MongoDB server. Confirm your current IP is allowed in MongoDB Atlas Network Access, the cluster is running, and outbound TCP port 27017 is permitted. ` +
      `Details: ${rawMessage}`
    );
  }

  if (/ssl|tls|certificate/i.test(rawMessage)) {
    return (
      `MongoDB TLS/SSL connection error. Ensure Node.js can negotiate TLS 1.2+ with Atlas and no proxy is intercepting port 27017. ` +
      `Details: ${rawMessage}`
    );
  }

  return `MongoDB connection failed: ${rawMessage}`;
};

const attachConnectionListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    if (env.NODE_ENV !== 'test') {
      console.warn('[MongoDB] Disconnected from database.');
    }
  });

  mongoose.connection.on('error', (err) => {
    if (env.NODE_ENV !== 'test') {
      console.error('[MongoDB] Runtime error:', redactUri(err?.message || err));
    }
  });
};

const connectDB = async (uri = env.MONGODB_URI) => {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);
  attachConnectionListeners();

  try {
    await ensureSrvDnsResolution(uri);

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    isConnected = true;
    if (env.NODE_ENV !== 'test') {
      console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
    }
    return conn.connection;
  } catch (err) {
    const friendlyMessage = formatConnectionError(err, uri);
    const wrappedError = new Error(friendlyMessage);
    wrappedError.code = err?.code;
    wrappedError.cause = err;
    throw wrappedError;
  }
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
};

const supportsTransactions = () => {
  try {
    const client = mongoose.connection.getClient();
    const topologyType = client?.topology?.description?.type;
    return topologyType === 'ReplicaSetWithPrimary' || topologyType === 'Sharded';
  } catch {
    return false;
  }
};

module.exports = {
  connectDB,
  disconnectDB,
  supportsTransactions,
  extractSrvHostname,
  isSrvDnsError,
  formatConnectionError,
  ensureSrvDnsResolution,
};
