# Deployment

Use Docker Compose. No checkout, no build.

## Start up

```sh
mkdir luzzle && cd luzzle
mkdir -p config archive assets/pieces assets/previews data content rclone static nginx/cache
touch .env
```

Save [docker-compose.yml](docker-compose.yml) here and
[config.example.yaml](config.example.yaml) as `config/config.yaml`. Set `url.app`, map
your [piece types](config.md#piece-types), and set up [sign-in](config.md#sign-in) if
you want the editor. Make the archive, data, assets, rclone state and cache writable by
the service user (`1000:1000` unless you set `UID` and `GID`). Keep `.env` private.

```sh
docker compose up -d
```

Open <http://localhost:8080> or your public HTTPS URL. Sign in at `/admin` and publish
from `/admin/publish`. Indexing alone doesn't put anything on the public site.

## Update

Back up your data. If you pin `LUZZLE_VERSION` in `.env`, change it first.

```sh
docker compose pull
docker compose up -d
```

## When something is off

Check `/api/health`, `/admin/health` and `docker compose logs --tail=100`. After a YAML
edit, `docker compose restart luzzle-web luzzle-worker`. After changing `.env` or
mounts, use `docker compose up -d --force-recreate` instead.

Keep `assets/previews` mounted in both services: worker writes it, web reads it. The
[Compose example](docker-compose.yml) shows both mounts.

## Clear cached public pages

A restart won't clear Nginx's cache. Publishing does. To clear it without publishing,
first verify `./nginx/cache` is the dedicated cache mount from the example:

```sh
docker compose stop luzzle-proxy
find ./nginx/cache -mindepth 1 -delete
docker compose start luzzle-proxy
```

This clears the whole cache and briefly stops public traffic. Clear affected HTML and
data responses from any CDN too, including filtered and paginated URLs.

## Optional remote sync

Put credentials in `rclone/rclone.conf`. `sync.archive` is bidirectional; `sync.cdn`
ships generated assets. Leave the remote or path empty to disable it. CDN
`strategy: sync` deletes destination-only files; `copy` doesn't.
