# Darujte AI

Vánoční certifikáty Inspiruj.se. Kupující vyplní objednávku a zaplatí ve Stripe. Až po potvrzení platby přijde e-mail s PDF, adresou certifikátu a QR kódem. Obdarovaný si vybere jeden volný termín workshopu nebo konzultace.

## Provoz

- **Termíny** se přidávají v `/admin/vanocni`. Čas je pražský. U konzultace lze nastavit kapacitu jednoho místa a vložit odkaz na online hovor. Skrytí termínu zachová už potvrzené rezervace.
- Ve stejné administraci je přehled zaplacených objednávek a rezervací. Pokud poskytovatel e-mail nepřijal, lze odeslání zopakovat.
- Netlify staví větev `christmas-gift` podle `netlify.toml`. K projektu připojte PostgreSQL přes `DATABASE_URL`. Na prázdnou databázi použijte migraci `prisma/christmas-setup.sql` a přímé připojení `DIRECT_URL`. Pro přenos starších certifikátů nejprve ověřte formát tabulky na zdrojové větvi.
- V produkčním prostředí Netlify nastavte proměnné z `.env.example`. Cílová hodnota `GIFT_SITE_URL` je `https://darek.inspiruj.se` po připojení domény.
- Ve Stripe zaregistrujte `/api/gifts/stripe` na cílové adrese pro `checkout.session.completed` a `checkout.session.async_payment_succeeded`. Tajemství endpointu je `STRIPE_WEBHOOK_SECRET`. Použijte odpovídající testovací nebo produkční režim pro API klíč i webhook.
- Resend potřebuje ověřeného odesílatele pro `GIFT_FROM_EMAIL`. Po ověření platby, doručení a rezervace nastavte cenu v `GIFT_PRICE_CZK` a otevřete prodej pomocí `GIFT_SALES_OPEN=true`.

## Místní spuštění

```sh
npm ci
cp .env.example .env
npm run db:push
npm run dev
```

`npm run build` sestaví produkční aplikaci, `npm run lint` ověří zdrojové soubory.
