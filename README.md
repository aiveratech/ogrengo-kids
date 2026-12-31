# ÖğrenGo Kids

Çocuklara yönelik, OGO karakteri eşliğinde İngilizce kelime, dinleme, konuşma ve ders etkinlikleri sunan React + TypeScript uygulaması. Web/PWA ve Capacitor tabanlı Android uygulaması olarak çalışır.

## Gereksinimler

- Node.js 24 LTS (Capacitor CLI çalışma zamanı)
- Bun (kilit dosyasına göre bağımlılık kurulumu)
- Java 21 ve Android SDK (Android derlemesi için)
- Git

## Kurulum

```bash
git clone https://github.com/aiveratech/aiveratech-ogrengo-kids.git
cd aiveratech-ogrengo-kids
git switch main
bun install --frozen-lockfile
cp .env.example .env
```

`.env` dosyasına yalnızca yerel geliştirme için gerekli değerleri girin. Gerçek anahtarları Git'e veya istemci koduna eklemeyin.

## Geliştirme

```bash
bun run dev
```

Vite/Express geliştirme sunucusu varsayılan olarak 3000 portunu kullanır. `PORT` ile değiştirilebilir.

## Kalite kontrolleri

```bash
bun run lint
bun run test
bun run curriculum:validate
bun run build
```

- `lint`: TypeScript tip kontrolü (`tsc --noEmit`).
- `test`: Vitest gerektirmeyen, mevcut `tsx` çalıştırıcısı ve Node test API'siyle SRS birim testleri.
- `curriculum:validate`: Pre-A1 ders JSON dosyalarının pedagojik/şema kontrolleri.
- `build`: Web uygulamasını `dist/` dizinine ve Express sunucusunu `server.js` dosyasına derler.

## Android

Android platformu ilk kez oluşturulacaksa:

```bash
bun run build
bunx cap add android
bun scripts/ensure-android-microphone-permission.mjs
bunx cap sync android
bunx cap open android
```

Mevcut Android projesini web değişiklikleriyle eşitlemek için:

```bash
bun run android:sync
```

Debug APK üretmek için Android Studio veya CI kullanılabilir. GitHub Actions `Android Debug Build` iş akışı, `main` dalında lint, test, müfredat doğrulaması, web build ve Android APK derlemesini çalıştırır. Üretilen APK `ogrengo-android-debug` artifact'ı olarak saklanır.

Android konuşma sentezi cihazın yerel Android TTS motorunu kullanır. Çevrimdışı İngilizce telaffuz için cihazın metin okuma ayarlarından İngilizce ses verisinin indirilmiş olması gerekir. AI öğretmen sohbeti ve sunucu tabanlı özellikler internet ve sunucu yapılandırması gerektirir.

## Ortam değişkenleri

Örnek anahtarların tam listesi `.env.example` dosyasındadır.

### İstemciye açık değişkenler

Vite yalnızca `VITE_` önekli değişkenleri tarayıcı paketine aktarır. Bu alana gizli anahtar koymayın.

| Değişken | Amaç |
| --- | --- |
| `VITE_PUBLIC_APP_URL` | Supabase e-posta doğrulama ve parola sıfırlama yönlendirmelerinde kullanılan herkese açık uygulama adresi. |
| `VITE_SUPABASE_URL` | Supabase proje URL'si. |
| `VITE_SUPABASE_PROJECT_ID` | Supabase proje kimliği. |
| `VITE_SUPABASE_ANON_KEY` | Tarayıcıda kullanılabilen Supabase anon/publishable anahtarı; RLS politikaları zorunludur. |

### Yalnızca sunucuda tutulacak değişkenler

| Değişken | Amaç |
| --- | --- |
| `GEMINI_API_KEY` | Gemini öğretmen ve TTS servisleri. |
| `APP_URL` | Çalışma ortamının uygulama URL'si. |
| `SESSION_SECRET` | Oturum imzalama sırrı; üretimde güçlü rastgele değer kullanın. |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Sunucu Supabase bağlantısı. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yönetici işlemleri; hiçbir zaman istemciye aktarılmamalı. |
| `SUPABASE_REGION` | Supabase bölgesi. |
| `INITIAL_SUPER_ADMIN_EMAIL` | İlk yönetici hesabı için e-posta. |
| `ADMIN_BOOTSTRAP_SECRET` | İlk yönetici kurulumunu yetkilendiren sır. |
| `RESEND_API_KEY`, `PARENTAL_CONSENT_FROM_EMAIL` | Veli onay e-postaları. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe sunucu entegrasyonu. |
| `STRIPE_PRICE_PLUS_MONTHLY`, `STRIPE_PRICE_PRO_MONTHLY` | Abonelik fiyat kimlikleri. |
| `PORT`, `NODE_ENV` | Sunucu portu ve çalışma modu (isteğe bağlı). |

Yerel `.env` dosyası `.gitignore` içindedir. Render/AI Studio gibi dağıtımlarda sunucu değişkenlerini ilgili platformun secret/environment settings alanında tanımlayın. `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `SESSION_SECRET`, `ADMIN_BOOTSTRAP_SECRET`, Resend ve Stripe anahtarlarını asla `VITE_` ile adlandırmayın.

## Güvenlik

- Supabase service-role, Gemini, Resend ve Stripe sırları yalnızca sunucu ortamında saklanır.
- İstemci Supabase anahtarı gizli değildir; erişim kontrolü Row Level Security ile yapılmalıdır.
- Üretim ortamında `SESSION_SECRET` güçlü ve kalıcı bir değer olmalıdır.
- Çocuk hesapları ve veli onayıyla ilgili sunucu kontrollerini devre dışı bırakmayın.
- Bağımlılık güvenlik denetimi CI içinde `npm audit --audit-level=high` ile yürütülür.

## Proje yapısı

- `src/components/`: React ekranları ve etkileşim bileşenleri
- `src/lib/`: API, kimlik doğrulama, senkronizasyon, konuşma ve tekrar mantığı
- `src/data/`: Müfredat, kelime bankası ve arayüz metinleri
- `docs/curriculum/`: Pre-A1 içerik taslakları
- `scripts/`: Android yapılandırması ve içerik doğrulama
- `server.ts`: Express API sunucusu
