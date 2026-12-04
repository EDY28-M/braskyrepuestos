from pathlib import Path
import re
p=Path('src/styles/public-funcar.css')
s=p.read_text()
s=s.replace('.pf-product:hover {\n  border-color: #eef1f6;\n  box-shadow: 0 18px 34px -30px rgba(11, 61, 145, 0.35);\n}', '.pf-product:hover,\n.pf-product:focus-within {\n  border-color: var(--pf-red);\n  box-shadow: none;\n}')
# Fix the centered company paragraph at its source of specificity conflict.
a=s.index('.pf-section-head--left .pf-section-head__desc {')
s=s[:a]+'''.pf-company .pf-section-head__desc {
  max-width: 760px;
  margin: 16px auto 0;
  text-align: center;
  text-wrap: pretty;
}

'''+s[a:]
a=s.index('.pf-shipping {');b=s.index('/* --------------------------------------------------------------------------\n   SEO',a)
s=s[:a]+'''.pf-shipping {
  position: relative;
  padding: 40px 0 48px;
  background: var(--pf-soft);
  color: var(--pf-text);
}

.pf-shipping__inner {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr);
  gap: 56px;
  align-items: center;
}

.pf-site .pf-shipping__photo {
  position: relative;
  min-width: 0;
  margin: 0;
}

.pf-shipping__photo img {
  width: 100%;
  height: auto;
  border-radius: 16px;
  object-fit: contain;
}

.pf-shipping__photo figcaption {
  margin-top: 8px;
  color: var(--pf-graphite);
  font-size: 11px;
  line-height: 18px;
  text-align: center;
}

.pf-shipping__copy {
  min-width: 0;
}

.pf-shipping__title {
  color: var(--pf-blue);
  font-size: 38px;
  font-weight: 800;
  line-height: 41px;
  letter-spacing: -0.01em;
  text-transform: uppercase;
}

.pf-site .pf-shipping__lead {
  max-width: 580px;
  margin-top: 16px;
  color: var(--pf-muted);
  font-size: 15px;
  line-height: 26px;
}

.pf-shipping__benefits {
  display: grid;
  gap: 22px;
  margin-top: 26px;
}

.pf-shipping__benefit {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.pf-shipping__benefit-icon {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  border-radius: 50%;
  background: rgba(215, 25, 32, .07);
  color: var(--pf-red);
}

.pf-shipping__benefit-icon svg {
  width: 22px;
  height: 22px;
}

.pf-shipping__benefit h3 {
  color: var(--pf-blue);
  font-size: 16px;
  font-weight: 700;
  line-height: 23px;
}

.pf-shipping__benefit p {
  margin-top: 4px;
  color: var(--pf-muted);
  font-size: 14px;
  line-height: 22px;
}

.pf-shipping__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 26px;
}

.pf-shipping__actions .pf-btn--outline {
  border-color: var(--pf-silver);
  color: var(--pf-blue);
}

.pf-shipping__actions .pf-btn--outline:hover {
  background: #fff;
  border-color: var(--pf-blue);
}

.pf-site .pf-shipping__note {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 14px;
  color: var(--pf-muted);
  font-size: 12px;
  line-height: 18px;
}

.pf-shipping__note svg {
  width: 13px;
  height: 13px;
  flex: none;
  margin-top: 1px;
}

'''+s[b:]
# Remove obsolete numbered-step and inset-photo rules.
s=re.sub(r'\n  \.pf-shipping__eyebrow \{[^}]*\}', '', s)
s=re.sub(r'\n  \.pf-shipping__step(?:num| h3| p)? \{[^}]*\}', '', s)
a=s.index('.pf-site .pf-shipping__photo {',s.index('/* Public imagery refresh:'))
b=s.index('.pf-gallery__reference {',a)
s=s[:a]+s[b:]
s=s.replace('  .pf-site .pf-shipping__photo { margin-top: 12px; }\n','').replace('  .pf-shipping__photo img { height: 220px; }\n','')
s=s.replace('  .pf-shipping {\n    padding: 16px 0 28px;', '  .pf-shipping {\n    padding: 28px 0 36px;')
s=s.replace('  .pf-site .pf-shipping__lead {\n    margin-top: 8px;', '  .pf-site .pf-shipping__lead {\n    margin-top: 12px;')
s+='''
@media (max-width: 740px) {
  .pf-company .pf-section-head__desc { margin-top: 12px; }
  .pf-shipping__benefits { gap: 18px; margin-top: 22px; }
  .pf-shipping__benefit { grid-template-columns: 38px minmax(0, 1fr); gap: 12px; }
  .pf-shipping__benefit-icon { width: 38px; height: 38px; }
  .pf-shipping__benefit-icon svg { width: 20px; height: 20px; }
  .pf-shipping__benefit h3 { font-size: 14px; line-height: 21px; }
  .pf-shipping__benefit p { font-size: 12.5px; line-height: 20px; }
}
'''
p.write_text(s)
