# Auth y emails — Agamotto

Este doc aclara una confusión común: **hay dos sistemas de email distintos** en el proyecto.

## Los dos sistemas

| Tipo de email | Quién lo manda | Para qué |
|---|---|---|
| Auth (signup confirm, password reset, magic link) | **Supabase** | Verificar identidad del usuario |
| Operativos (alertas de congestión, reportes semanales) | **Tu backend con Resend** | Notificar a operadores cuando hay eventos |

**No mezclar**: la `RESEND_API_KEY` que tenés configurada **NO se usa para auth**. Los emails que llegan con código de confirmación vienen del SMTP de Supabase.

## Flujo de "Olvidé mi contraseña"

```
Usuario en /login
   ↓ click "¿Olvidaste tu contraseña?"
/forgot-password
   ↓ ingresa email + click "Enviar link"
   ↓ supabase.auth.resetPasswordForEmail(email, { redirectTo: '/auth/callback?next=/reset-password' })
Supabase manda email
   ↓ usuario clickea link en su email
{SUPABASE_URL}/auth/v1/verify?type=recovery&token_hash=...&redirect_to=...
   ↓ Supabase verifica token y redirige
/auth/callback?code=xxx&next=/reset-password
   ↓ callback intercambia code por sesión activa
/reset-password
   ↓ usuario ingresa nueva contraseña
   ↓ supabase.auth.updateUser({ password })
/  ← logueado con la nueva contraseña
```

El link expira en **1 hora** (config default de Supabase).

## Configuración necesaria en Supabase Dashboard

Para que el flow anterior funcione:

1. https://supabase.com/dashboard → tu proyecto → **Authentication** → **URL Configuration**.
2. **Site URL**: `http://localhost:3000` (cambiar a tu dominio en producción).
3. **Redirect URLs**: agregar:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/auth/callback?next=/reset-password`
   - (en producción: las mismas con tu dominio)

Si el link del email cae en una URL no listada acá, Supabase rechaza la redirección y termina en `/login` con `error_code=access_denied`.

## ¿Cómo recuperar acceso si perdiste la contraseña antes de tener este flow?

Como admin del proyecto Supabase, podés:

1. Dashboard → **Authentication** → **Users**.
2. Click en tu usuario → menú `⋯` → **Send password recovery**.
3. Te llega email → seguís el flow normal.

Alternativa: borrar el usuario y volver a crearlo con la contraseña que recuerdes.

## Configurar Resend como SMTP custom de Supabase (producción)

Por defecto los emails de auth llegan desde `noreply@mail.app.supabase.io` y están limitados (en plan free) a unos pocos por hora. Para producción conviene apuntar Supabase a tu cuenta de Resend.

### Pasos

1. **Resend**: https://resend.com → crear API key con permiso `Sending access`.
2. **Resend**: agregar y verificar tu dominio (DNS — registros SPF/DKIM/DMARC).
3. **Supabase Dashboard** → **Project Settings** → **Authentication** → **SMTP Settings**:
   - Enable Custom SMTP: ✅
   - Sender email: `noreply@tu-dominio.com`
   - Sender name: `Agamotto`
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: la API key de Resend (`re_...`)
4. **Save** y mandar un test desde "Send test email".

A partir de acá, los emails de signup/recovery llegan desde tu dominio y se cuentan en el plan de Resend (3000/mes gratis).

## Los emails de alertas operativas (Resend en backend)

Esos NO los maneja Supabase. Los manda directamente el backend desde `agamotto-api/src/agamotto/api/notifications.py` cuando un run termina con alertas. Variables en `agamotto-api/.env`:

```
RESEND_API_KEY=re_xxxx
ALERT_NOTIFICATION_EMAIL=tu@institucion.edu
```

> **Ojo:** actualmente tenés `RESEND_API_KEY` en `agamotto-app/.env.local`. Esa ubicación **no la lee el backend**. Si querés alertas operativas, copiala a `agamotto-api/.env` (o solo movela y la sacás del frontend).

## Checklist mínimo para que todo funcione localmente

- [ ] `.env.local` del frontend con `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- [ ] Supabase Dashboard → URL Configuration → `localhost:3000/auth/callback` agregado.
- [ ] Email Auth habilitado en Authentication → Providers → Email.
- [ ] (Opcional) Confirm email desactivado durante desarrollo, para no depender de los emails.
