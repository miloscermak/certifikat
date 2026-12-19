# Darujte AI

Dárkové certifikáty Inspiruj.se. Kupující zaplatí ve Stripe a e-mailem dostane soukromý odkaz k vytvoření certifikátu. Vybere AI Masterclass nebo individuální konzultaci, doplní jméno a může přidat věnování. Pak si stáhne PDF a získá samostatný odkaz pro obdarovaného.

## Provoz

- **Termíny AI Masterclass** přidávejte v `/admin/vanocni`. Začátek je v pražském čase, výchozí délka je 240 minut. Uveďte kapacitu a podle potřeby doplňte místo či pokyny. Skrytí termínu zachová potvrzené rezervace. Individuální konzultace se domlouvá přes veřejný e-mail a telefon uvedený u certifikátu.
- Administrace zobrazuje potvrzené objednávky i rezervace a umožňuje zopakovat e-mail, pokud ho poskytovatel nepřijal. Pro přihlášení nastavte `ADMIN_PASSWORD` a `JWT_SECRET`.
- Netlify staví větev `christmas-gift`. Připojte PostgreSQL přes `DATABASE_URL`. Na prázdnou databázi použijte v tomto pořadí `prisma/christmas-setup.sql` a `prisma/gift-personalization.sql`. U databáze, která už obsahuje tabulky původního projektu, stačí druhá migrace.
- `GIFT_SITE_URL` určuje adresu webu v e-mailech a PDF. Po připojení nastavte `https://certifikat.inspiruj.se`. Resend vyžaduje ověřeného odesílatele pro `GIFT_FROM_EMAIL`.

## Stripe

1. V příslušném režimu založte produkt Dárkový certifikát Inspiruj.se s jednorázovou cenou 2 990 Kč bez DPH. Uložte `price_…` jako `STRIPE_GIFT_PRICE_ID`. `GIFT_PRICE_CZK` obsahuje stejnou cenu v celých Kč před DPH.
2. Vytvořte manuální sazbu DPH 21 % přičítanou k ceně a uložte `txr_…` jako `STRIPE_GIFT_TAX_RATE_ID`. Bez slevy je výsledná cena 3 617,90 Kč.
3. Slevy spravujte v **Product catalog → Coupons**. Pro výdej předem uhrazeného nebo bezplatného certifikátu použijte jednorázový 100% kupón omezený na tento produkt a vytvořte zákaznický promotion code. Limit uplatnění nastavte podle toho, kolika lidem má kód sloužit. Při plné slevě Stripe nevyžaduje kartu a certifikát se vystaví po potvrzení objednávky.
4. Zaregistrujte Stripe webhook `/api/gifts/stripe` pro `checkout.session.completed` a `checkout.session.async_payment_succeeded`, ve formátu Snapshot. Uložte `STRIPE_WEBHOOK_SECRET` a `STRIPE_SECRET_KEY` ze stejného režimu.
5. Veřejný prodej otevře `GIFT_SALES_OPEN=true` s ostrým klíčem Stripe. Neveřejný test využívá samostatný `GIFT_TEST_CHECKOUT_TOKEN` a klíč Stripe Sandbox.

## Místní spuštění

```sh
npm ci
cp .env.example .env
npm run db:push
npm run dev
```

`npm run build` sestaví produkční aplikaci, `npm run lint` ověří zdrojové soubory.
