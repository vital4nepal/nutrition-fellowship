CREATE TABLE challenges (
 id TEXT PRIMARY KEY, email TEXT NOT NULL, ip TEXT NOT NULL, digest TEXT NOT NULL,
 created INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX codes_email ON challenges(email,created);
CREATE INDEX codes_ip ON challenges(ip,created);
CREATE TABLE sessions (digest TEXT PRIMARY KEY, email TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE programs (
 id TEXT PRIMARY KEY, email TEXT NOT NULL, draft TEXT NOT NULL, published TEXT,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','cancelled')),
 revision INTEGER NOT NULL DEFAULT 1, sequence INTEGER NOT NULL DEFAULT 0,
 updated INTEGER NOT NULL, published_at INTEGER, reviewer TEXT, note TEXT DEFAULT ''
);
CREATE INDEX programs_owner ON programs(email);
