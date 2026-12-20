'use strict';
const { spawnSync } = require('node:child_process');
const { PrismaClient } = require('@prisma/client');

const need = (k) => {
  const v = process.env[k];
  if (!v) { console.error(`Missing env ${k}`); process.exit(1); }
  return v;
};
const host = need('DB_HOST');
const name = process.env.DB_NAME || 'tms';
const adminUser = process.env.DB_ADMIN_USER || 'tms_admin';
const adminPassword = need('DB_ADMIN_PASSWORD');
const adminUrl = `postgresql://${encodeURIComponent(adminUser)}:${encodeURIComponent(adminPassword)}@${host}:5432/${name}?schema=public&sslmode=require`;

function run(args, env) {
  const r = spawnSync('npx', ['--no-install', ...args], { stdio: 'inherit', env: { ...process.env, ...env } });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

function migrate() {
  console.log('== prisma migrate deploy ==');
  run(['prisma', 'migrate', 'deploy'], { DATABASE_URL: adminUrl });
}

function seed() {
  console.log('== seed ==');
  run(['tsx', 'prisma/seed.ts'], { DATABASE_URL: adminUrl });
}

async function setup() {
  const appPassword = need('DB_APP_PASSWORD');
  if (!/^[A-Za-z0-9]{16,}$/.test(appPassword)) {
    throw new Error('DB_APP_PASSWORD must be 16+ letters/digits only');
  }
  const prisma = new PrismaClient({ datasourceUrl: adminUrl });
  try {
    const rows = await prisma.$queryRawUnsafe(`SELECT 1 FROM pg_roles WHERE rolname = 'tms_app'`);
    if (rows.length === 0) await prisma.$executeRawUnsafe(`CREATE ROLE tms_app LOGIN PASSWORD '${appPassword}'`);
    else await prisma.$executeRawUnsafe(`ALTER ROLE tms_app WITH LOGIN PASSWORD '${appPassword}'`);
    const stmts = [
      `GRANT CONNECT ON DATABASE "${name}" TO tms_app`,
      `GRANT USAGE ON SCHEMA public TO tms_app`,
      `ALTER DEFAULT PRIVILEGES FOR ROLE "${adminUser}" IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO tms_app`,
      `ALTER DEFAULT PRIVILEGES FOR ROLE "${adminUser}" IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO tms_app`,
      `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO tms_app`,
      `GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO tms_app`,
    ];
    for (const s of stmts) await prisma.$executeRawUnsafe(s);
    console.log('== setup: tms_app role ready ==');
  } finally {
    await prisma.$disconnect();
  }
}

(async () => {
  const cmd = process.argv[2];
  if (cmd === 'all') { migrate(); await setup(); }
  else if (cmd === 'migrate') migrate();
  else if (cmd === 'setup') await setup();
  else if (cmd === 'seed') seed();
  else { console.error('Usage: db-admin.js all|migrate|setup|seed'); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });