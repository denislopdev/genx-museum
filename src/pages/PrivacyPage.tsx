export function PrivacyPage() {
  return (
    <article className="fade-in" style={{ maxWidth: 720 }}>
      <h1>Privacy</h1>
      <p>
        GEN X — We Remember is a static site. Preferences, favorites, My Memories, recently viewed
        items, and quiz answers are stored in your browser&apos;s LocalStorage on this device only.
      </p>
      <p>
        There is no account system and no server-side personal collection. Clearing site data in your
        browser removes your local memories.
      </p>
      <p>
        The Name Map keeps visit counts in this browser and, on the public site, adds anonymous
        totals through the free Abacus counter used by the KeySpace 3D statistics page. No visit
        numbers are invented. Buy me a coffee opens Denis Lop’s public page.
      </p>
      <p>
        Social share buttons open third-party sites (Facebook, WhatsApp, Telegram) or use the
        browser&apos;s native share sheet. Those services have their own privacy policies.
      </p>
    </article>
  );
}
