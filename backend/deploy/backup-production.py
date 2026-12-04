#!/usr/bin/env python3
"""Private, portable backup of BRAKSY only. Run as root on the production VPS."""
import datetime
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile

os.umask(0o077)
destination = Path('/var/backups/brasky/daily')
destination.mkdir(parents=True, exist_ok=True, mode=0o700)
timestamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
archive = destination / f'brasky-{timestamp}.tar.gz'
partial = archive.with_suffix('.partial')


def source_filter(info):
    parts = Path(info.name).parts
    if any(part in {'node_modules', 'bin', 'obj', '.git', '.demo', '.backups', 'backups', 'tmp', 'test-results', '__pycache__'} for part in parts):
        return None
    filename = Path(info.name).name
    if (filename.startswith('.env') and filename != '.env.example') or filename == 'appsettings.Development.json':
        return None
    return info


try:
    with tempfile.TemporaryDirectory(prefix='brasky-backup-') as temporary:
        staging = Path(temporary)
        with (staging / 'database.sql').open('wb') as output:
            subprocess.run(['mysqldump', '--single-transaction', '--routines', '--events', '--triggers', '--no-tablespaces', '--hex-blob', 'BraskyDb'], stdout=output, check=True)
        counts = subprocess.check_output(['mysql', '--batch', '--skip-column-names', '-e', 'SELECT COUNT(*) FROM BraskyDb.products; SELECT COUNT(*) FROM BraskyDb.categories; SELECT COUNT(*) FROM BraskyDb.brands;'], text=True).splitlines()
        (staging / 'manifest.json').write_text(json.dumps({
            'project': 'brasky', 'database': 'BraskyDb', 'created_at_utc': timestamp,
            'counts': dict(zip(['products', 'categories', 'brands'], map(int, counts))),
            'restore_notes': 'Restore database.sql into a new empty database; deploy source/backend and source/frontend or restore runtime/frontend, runtime/api and runtime/seo with their service/nginx configurations. Restore runtime/data to /var/lib/brasky with owner brasky. Supply new database/JWT/SMTP credentials and TLS certificates separately. ORC is not included.',
        }, indent=2))
        with tarfile.open(partial, 'w:gz') as output:
            for name in ['database.sql', 'manifest.json']:
                output.add(staging / name, arcname=name)
            for source, target in [
                ('/var/www/brasky-frontend', 'runtime/frontend'),
                ('/opt/brasky-api', 'runtime/api'),
                ('/opt/brasky-seo', 'runtime/seo'),
                ('/var/lib/brasky', 'runtime/data'),
                ('/etc/nginx/conf.d/brasky.conf', 'config/nginx/brasky.conf'),
                ('/etc/nginx/conf.d/00-brasky-crawl-log.conf', 'config/nginx/00-brasky-crawl-log.conf'),
                ('/etc/nginx/conf.d/brasky-domain.conf', 'config/nginx/brasky-domain.conf'),
                ('/etc/nginx/snippets/brasky-app.conf', 'config/nginx/brasky-app.conf'),
                ('/etc/systemd/system/brasky-api.service', 'config/brasky-api.service'),
                ('/etc/systemd/system/brasky-seo.service', 'config/brasky-seo.service'),
                ('/root/proyectos/Brasky/backend/src', 'source/backend/src'),
                ('/root/proyectos/Brasky/backend/deploy', 'source/backend/deploy'),
                ('/root/proyectos/Brasky/HANDOFF.md', 'source/HANDOFF.md'),
                ('/root/proyectos/Brasky/docs/verified-fixes-20261028', 'documentation'),
                ('/root/proyectos/Brasky/docs/seo-20261028', 'documentation/seo'),
            ]:
                if Path(source).exists():
                    output.add(source, arcname=target, filter=source_filter)
            frontend = Path('/root/proyectos/Brasky/frontend')
            for name in ['src', 'public', 'scripts', 'functions', 'deploy', 'index.html', 'package.json', 'package-lock.json', 'vite.config.js', 'vite.seo.config.js', 'tailwind.config.js', '.env.example']:
                if (frontend / name).exists():
                    output.add(frontend / name, arcname=f'source/frontend/{name}', filter=source_filter)
        # Read the complete archive before publishing it; verify checksums on transfer.
        with tarfile.open(partial, 'r:gz') as verification:
            for member in verification:
                if member.isfile():
                    stream = verification.extractfile(member)
                    while stream.read(1024 * 1024):
                        pass
        partial.replace(archive)
        digest = hashlib.file_digest(archive.open('rb'), 'sha256').hexdigest()
        archive.with_suffix(archive.suffix + '.sha256').write_text(f'{digest}  {archive.name}\n')
    # Keep the seven most recent completed backups. Never prune a failed run.
    for old in sorted(destination.glob('brasky-*.tar.gz'), reverse=True)[7:]:
        old.unlink()
        old.with_suffix(old.suffix + '.sha256').unlink(missing_ok=True)
    print(f'BRAKSY backup verified: {archive} ({archive.stat().st_size} bytes)')
finally:
    partial.unlink(missing_ok=True)
