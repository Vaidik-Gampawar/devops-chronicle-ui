# Backups, monitoring, and publishing

No extra hosted service or paid API is required. Existing hosting, database, and upload services remain subject to their own quotas and pricing. Local monitoring runs only while your computer is awake, signed in, connected, and able to execute Node.js. It is not an always-on incident service.

## Private configuration

Install dependencies with `npm ci`. Configure `MONGO_URI` in the ignored `backend/.env` file. On the first operations command, a random backup passphrase is generated and saved with the connection configuration in `~/.local/share/devops-chronicle/operations.env` (owner-only permissions). The source database is the one selected by the connection string; MongoDB defaults to `test` when no database is specified.

Keep a separate secure copy of the backup passphrase. Losing the passphrase makes archives unrecoverable. Never commit the configuration, passphrase, archives, or decrypted data. Local disk backups do not protect against loss of that same disk. Copy encrypted archives to storage you already own and retain the key separately. No remote backup subscription is configured.

## Create and verify an archive

```sh
npm run ops:backup
npm run ops:status
npm run ops:restore -- --file /absolute/path/to/chronicle-backup.dcb
```

Archives live in `~/.local/share/devops-chronicle/backups/`. The newest seven are retained. Each archive contains journal posts, categories, tags, author profiles, settings, revisions, and collection indexes. BSON types are preserved. Sign-in limiter records and uploaded Cloudinary image binaries are excluded; media URLs are retained. A backup is a sequential collection snapshot, not a point-in-time transaction across active writes. For a consistent editorial snapshot, avoid publishing while creating it.

Archives use gzip, Node's scrypt key derivation, and authenticated AES-256-GCM encryption. Every newly written archive is decrypted and parsed to verify it. The admin Operations panel also offers encrypted archive downloads with a passphrase you provide; browser downloads have a 4 MB limit. Use the local command for larger exports.

## Restore safely

Verification is the default and writes nothing. To perform a recovery drill, explicitly select a **separate empty database**:

```sh
npm run ops:restore -- --file /absolute/path/to/backup.dcb --apply --database chronicle_restore_drill
```

The tool refuses the source database and refuses targets containing documents in restored collections before inserting anything. It recreates indexes and compares document counts. An interrupted restore can leave a partial target; choose another empty target or inspect and clear that disposable recovery database yourself before retrying. It does not switch the website to the restored database. Review recovered data before changing `MONGO_URI` and redeploying.

A restore can consume database storage. Stay within your existing plan's quota; this project does not upgrade plans or provision another cluster. Unit tests exercise restore behavior with a fake database; no recovery drill is run against production automatically.

## Health checks and a local schedule

```sh
npm run ops:monitor
npm run ops:install
npm run ops:status
npm run ops:uninstall
```

On macOS, `ops:install` creates `~/Library/LaunchAgents/dev.chronicle.operations.plist`. It runs every 15 minutes, checks the public `/api/health` endpoint, and creates a backup when the most recent backup is older than 24 hours. Node.js and this checkout must remain at their installed paths. It does not wake the computer or install a cloud job. Uninstall removes the schedule and keeps existing backups.

Health changes are recorded as `ALERT` or `RECOVERED` in `~/.local/share/devops-chronicle/monitor.log`; the most recent check and backup are in `state.json`. These are local logs, not email or SMS alerts. Review or rotate the log periodically. For Linux or Windows, schedule `node /absolute/path/to/scripts/operations.cjs tick` with the operating system's scheduler and a private `--config /absolute/path/to/operations.env`.

The admin Operations panel checks health every minute while visible. You may explicitly enable browser notifications; they require browser permission and the dashboard tab to remain open. There is no paid notification provider and no delivery guarantee. When MongoDB is unavailable, authentication and database APIs fail closed. The public health endpoint returns 503 with a safe error code.

## Scheduled posts and revisions

Choose **Scheduled** and a future local date/time in the editor. The editor sends an absolute UTC timestamp. Public API, SEO, feeds, and category queries expose scheduled posts only after that timestamp; no cron is involved. An already open page may need refreshing, and RSS/sitemap caching can delay discovery by up to a minute.

Every successful edit stores the previous version, retaining the newest 20. A restore saves the restored content as a draft and preserves the current content as another revision. Concurrent stale saves receive a conflict instead of overwriting a newer version. Browser autosave is a local recovery aid, not a server backup: it depends on available browser storage and does not sync devices. Clear sensitive draft text from a shared browser after publishing.

## Credential maintenance

Keep `JWT_SECRET`, `ADMIN_PASSWORD`, database credentials, and upload secrets outside Git. The application no longer accepts a fallback JWT signing secret. Rotate any credentials that previously appeared in repository history; deleting the file from the current branch alone cannot invalidate them. This tool does not bypass MongoDB Atlas organization restrictions or change access/network rules.
