# recaptcha-v3-solver

reCAPTCHA v3 token solver. Gets 0.9 score.

## Install

```bash
npm install
```

## Usage

```bash
node index.js
```

## API

### POST /solve

```json
{
  "domain": "https://example.com/login",
  "siteKey": "6Le...",
  "action": "login"
}
```

Response:

```json
{
  "token": "03AFcWeA...",
  "time": 3.2
}
```

### GET /health

```json
{ "status": "ok" }
```

## Test

```bash
python3 test.py
```

```
[1/10] score: 0.9 - 3.4s
[2/10] score: 0.9 - 1.2s
[3/10] score: 0.9 - 1.1s
...
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3000 | Server port |
