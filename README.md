# dsh-django-hardener

Zero-token Django settings & views security auditor: flags DEBUG = True, wildcard ALLOWED_HOSTS = ['*'], @csrf_exempt state-changing views, mark_safe() f-string XSS, and disabled HTTPS/cookie guards, with a hardened Django production security settings generator.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `django_hardener_scan`: Scan Django Python files for DEBUG=True, wildcard ALLOWED_HOSTS, @csrf_exempt mutations, mark_safe f-string XSS, and disabled HTTPS cookie settings.
- `django_hardener_generate_settings`: Generate Django production security settings block from 'allowedHosts=app.example.com,api.example.com hstsSeconds=31536000'.

## Develop

```bash
npm run check
```

## License

MIT
