# 09 — Testing med Playwright

## Strategi

Furunes har én test-type i v1: **Playwright e2e-tester**. Ingen unit-tester, ingen component-tester. Begrunnelse: appen er enkel nok til at e2e-tester gir best dekning per investert tid, og de fungerer som levende dokumentasjon på akseptansekriteriene fra fase-planen.

## Playwright kan brukes på to måter

### 1. Som vanlige tester (`pnpm test`)

Tradisjonelle e2e-tester som kjøres lokalt og i CI. Sjekker at sidene fungerer som forventet.

### 2. Som MCP-server (under utvikling)

Claude Code kan åpne en faktisk nettleser og verifisere visuelt at noe ser riktig ut, før du selv tester. Dette er konfigurert via `.cursor/mcp.json` i repoet — ingen Cursor-add-on nødvendig.

## Oppsett av Playwright

### Installasjon (én gang per prosjekt)

```bash
pnpm add -D @playwright/test
pnpm dlx playwright install chromium
```

### `playwright.config.ts`

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      use: { ...devices['iPhone 13'] },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

## Playwright MCP for Cursor

Filen `.cursor/mcp.json` skal ligge i repo-roten:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```

**Hvordan det fungerer:**
1. Åpne prosjektet i Cursor
2. Cursor leser `.cursor/mcp.json` automatisk
3. Første gang en agent ber om browser-action, starter MCP-serveren via `npx`
4. Agenten kan nå navigere, klikke, ta screenshots og verifisere innhold

**Verifiser at det fungerer:** Cursor → Settings → MCP. "playwright" skal vises i listen som aktiv.

**Ingen ekstra extension trengs.** Den gamle Bridge-extensionen var for å koble til en eksisterende Chrome-instans — vi trenger ikke det. MCP-serveren starter sin egen browser.

## Test-eksempler

### Auth-flyt

```ts
// tests/auth.spec.ts
import { test, expect } from '@playwright/test';

test('login viser feilmelding ved ugyldig epost', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Epost').fill('ikke-en-epost');
  await page.getByRole('button', { name: 'Send lenke' }).click();
  await expect(page.getByText('Ugyldig epost')).toBeVisible();
});
```

### Områder

```ts
// tests/areas.spec.ts
import { test, expect } from '@playwright/test';
import { loginAs } from './helpers/auth';

test('opprette nytt område og navigere', async ({ page }) => {
  await loginAs(page, 'orjan@example.com');
  await page.goto('/areas/new');
  await page.getByLabel('Navn').fill('Test-prosjekt');
  await page.getByRole('button', { name: 'Opprett' }).click();
  await expect(page).toHaveURL(/\/test-prosjekt$/);
  await expect(page.getByRole('heading', { name: 'Test-prosjekt' })).toBeVisible();
});
```

### Mobil-test

```ts
test.use({ ...devices['iPhone 13'] });

test('bottom nav synlig på mobil', async ({ page }) => {
  await loginAs(page, 'orjan@example.com');
  await page.goto('/vestnes');
  await expect(page.getByRole('navigation', { name: 'Bottom' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Hjem' })).toBeVisible();
});
```

### Helper for login (forenkler tester)

```ts
// tests/helpers/auth.ts
import { Page } from '@playwright/test';

export async function loginAs(page: Page, email: string) {
  // I tester bruker vi en server-side endpoint som setter sesjons-cookie direkte,
  // istedenfor å gå gjennom magic link-flyten
  await page.goto('/login');
  // ... evt. test-only auth-endpoint
}
```

For testing trenger vi en `/api/test/login`-route som kun er tilgjengelig i development/test og som setter sesjon for en testbruker direkte. Dette unngår at hver test må håndtere magic link-epost.

## Test-data

For å unngå at tester stepper hverandre, bruker vi:
- **Egne test-områder** med uuid-suffix (f.eks. `test-area-${randomId}`)
- **Cleanup etter hver test** via `afterEach`-hook
- **Én test-bruker per scenario** — ikke gjenbruk

## Hva som testes vs. ikke

**Test:**
- Auth-flyter (login, invitation accept)
- CRUD på områder, prosjekter, oppgaver
- Status-endring og Kanban drag-and-drop
- Tilgangskontroll (kan ikke se andres områder)
- Sprint-flyt (planlegging → aktiv → retro)
- Søk

**Ikke test:**
- Pixel-perfect UI (det dekker manuell testing)
- Tredjeparts-biblioteker (vi stoler på shadcn/dnd-kit)
- E-post-leveranse (mockes)

## CI-integrasjon

Senere kan testene kjøres på hver PR via GitHub Actions:

```yaml
# .github/workflows/test.yml
name: Test
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - run: pnpm install
      - run: pnpm dlx playwright install --with-deps chromium
      - run: pnpm test
```

Dette settes opp etter Fase 9 — ikke prioritet i v1.

## Feilsøking

### MCP-serveren starter ikke

- Sjekk at Node.js er installert (`node --version` skal være ≥ 18)
- Restart Cursor etter endringer i `.cursor/mcp.json`
- Sjekk Cursor-logs: View → Output → "MCP" i dropdownen

### Tester feiler i CI men ikke lokalt

Vanligste årsaker:
- Race conditions — bruk `await expect(...)` framfor `await page.waitForTimeout()`
- Test-data lekker mellom tester — sjekk cleanup-hooks
- Forskjellig viewport-størrelse — eksplisitt `test.use({ viewport })` der relevant
