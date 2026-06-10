# Configuración de autenticación (Supabase Auth)

## 1. Habilitar Auth en Supabase

1. Dashboard → **Authentication** → **Providers**
2. Activar **Email** (por defecto suele estar activo)
3. Opcional: desactivar "Confirm email" si quieres login inmediato sin confirmar

## 2. Obtener las claves

1. Dashboard → **Settings** → **API**
2. Copia:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon** / **public** key (NO la service_role) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

## 3. Configurar el frontend

En `agamotto-app/.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJhbGci... (anon key)
```

## 4. Sin auth (desarrollo)

Si no añades estas variables, la app funciona **sin login** (acceso libre). Útil para desarrollo.

## 5. Crear el primer usuario

1. Ir a `http://localhost:3000/login`
2. Clic en "Crear cuenta"
3. Email + contraseña (mín. 6 caracteres)
4. Si "Confirm email" está activo, revisar el correo; si no, ya puedes entrar
