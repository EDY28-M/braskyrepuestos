from pathlib import Path
p=Path('src/styles/public-funcar.css')
s=p.read_text()
s=s.replace('--pf-blue-soft: #e2e7f7;', '--pf-blue-soft: #f1f2f3;').replace('--pf-blue-mist: #eef3fb;', '--pf-blue-mist: #f6f7f8;')
s=s.replace('  --pf-radius-card: 20px;', '  --pf-radius-card: 16px;')
s=s.replace('  padding: 4px;\n  transition: transform 0.45s', '  padding: 20px 20px 64px;\n  mix-blend-mode: multiply;\n  transition: transform 0.45s')
s=s.replace('  background: linear-gradient(135deg, #125bc9, #0b3d91);', '  background: var(--pf-soft);')
s=s.replace('  background: linear-gradient(135deg, #d71920, #a10e14);', '  background: var(--pf-soft);')
s=s.replace('  filter: drop-shadow(0 8px 12px rgba(0, 0, 0, 0.25));', '  mix-blend-mode: multiply;')
s=s.replace('  background: linear-gradient(90deg, rgba(11, 61, 145, 0.55) 0%, rgba(11, 61, 145, 0.12) 72%);', '  background: linear-gradient(90deg, #f7f7f7 2%, rgba(247, 247, 247, 0) 85%);')
s=s.replace('  background: linear-gradient(90deg, rgba(120, 8, 12, 0.6) 0%, rgba(120, 8, 12, 0.1) 72%);', '  background: linear-gradient(90deg, #f7f7f7 2%, rgba(247, 247, 247, 0) 85%);')
# Replace only the specified top-level component rule, preserving responsive rules.
def rule(selector,body):
 global s
 start=s.index(selector+' {')
 end=s.index('\n}',start)+2
 s=s[:start]+selector+' {\n'+body+'\n}'+s[end:]
rule('.pf-cat__title','  display: block;\n  max-width: 120px;\n  color: var(--pf-blue);\n  font-size: 20px;\n  font-weight: 800;\n  line-height: 22px;\n  letter-spacing: -0.02em;\n  text-transform: uppercase;\n  text-wrap: balance;')
rule('.pf-cat__go','  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  margin-top: 8px;\n  color: var(--pf-red);\n  font-size: 10px;\n  font-weight: 700;\n  letter-spacing: 0.04em;\n  text-transform: uppercase;')
rule('.pf-shipping','  position: relative;\n  padding: 64px 0;\n  background: var(--pf-soft);\n  color: var(--pf-text);')
rule('.pf-shipping__inner','  display: grid;\n  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);\n  gap: 64px;\n  align-items: center;')
rule('.pf-shipping__title','  color: var(--pf-blue);\n  font-size: 38px;\n  font-weight: 800;\n  line-height: 41px;\n  letter-spacing: -0.01em;\n  text-transform: uppercase;')
rule('.pf-shipping__lead','  max-width: 540px;\n  margin-top: 18px;\n  color: var(--pf-muted);\n  font-size: 15px;\n  line-height: 26px;')
# Remove the unused schematic map, timing boxes, and agency badges.
a=s.index('.pf-shipping__map {');b=s.index('.pf-shipping__steps {',a);s=s[:a]+s[b:]
a=s.index('.pf-agencies {');b=s.index('.pf-shipping__actions {',a);s=s[:a]+s[b:]
rule('.pf-shipping__step','  display: grid;\n  grid-template-columns: 38px minmax(0, 1fr);\n  gap: 16px;\n  padding: 20px 0;\n  border-bottom: 1px solid var(--pf-line);')
rule('.pf-shipping__stepnum','  display: grid;\n  width: 34px;\n  height: 34px;\n  place-items: center;\n  border: 1px solid var(--pf-silver);\n  border-radius: 50%;\n  color: var(--pf-red);\n  font-size: 11px;\n  font-weight: 800;')
rule('.pf-shipping__step h3','  color: var(--pf-blue);\n  font-size: 16px;\n  font-weight: 700;\n  line-height: 22px;')
rule('.pf-shipping__step p','  margin-top: 5px;\n  max-width: 55ch;\n  color: var(--pf-muted);\n  font-size: 14px;\n  line-height: 22px;')
rule('.pf-shipping__actions .pf-btn--primary','  background: var(--pf-red);\n  color: #fff;')
rule('.pf-shipping__actions .pf-btn--primary:hover','  background: var(--pf-red-dark);')
rule('.pf-shipping__actions .pf-btn--outline','  border-color: var(--pf-silver);\n  color: var(--pf-blue);')
rule('.pf-shipping__actions .pf-btn--outline:hover','  background: #fff;\n  border-color: var(--pf-blue);')
rule('.pf-shipping__note','  display: flex;\n  align-items: flex-start;\n  gap: 6px;\n  margin-top: 16px;\n  color: var(--pf-muted);\n  font-size: 12px;\n  line-height: 18px;')
rule('.pf-contact','  padding: 64px 0;\n  background: #fff;\n  border-top: 1px solid var(--pf-line);')
rule('.pf-map','  position: relative;\n  display: grid;\n  min-height: 340px;\n  overflow: hidden;\n  place-items: center;\n  border-radius: 12px;\n  background: var(--pf-soft);')
a=s.index('.pf-map__label {');b=s.index('.pf-map__card {',a);s=s[:a]+s[b:]
rule('.pf-collection-banner','  position: relative;\n  overflow: hidden;\n  height: 267px;\n  background: var(--pf-soft);\n  color: var(--pf-blue);')
rule('.pf-collection-banner__image','  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n  object-position: center 55%;')
rule('.pf-collection-banner::after',"  content: '';\n  position: absolute;\n  inset: 0;\n  background: linear-gradient(90deg, #f7f7f7 0%, rgba(247, 247, 247, .94) 28%, rgba(247, 247, 247, 0) 68%);")
rule('.pf-breadcrumb','  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin-bottom: auto;\n  color: var(--pf-graphite);\n  font-size: 13px;\n  line-height: 20px;')
rule('.pf-breadcrumb a:hover','  color: var(--pf-blue);\n  text-decoration: underline;\n  text-underline-offset: 2px;')
rule('.pf-collection-banner__title','  color: var(--pf-blue);\n  font-size: 48px;\n  font-weight: 800;\n  line-height: 50px;\n  letter-spacing: -0.01em;\n  text-transform: uppercase;')
rule('.pf-collection-banner__meta','  margin-top: 8px;\n  color: var(--pf-graphite);\n  font-size: 13px;\n  line-height: 20px;')
# Functional refinements for the new imagery, kept inside the public surface.
s+='''
/* Public imagery refresh: neutral surfaces, actual part types, no demo photos. */
.pf-product__reference {
  position: absolute;
  top: 10px;
  left: 12px;
  z-index: 1;
  color: var(--pf-graphite);
  font-size: 10px;
  line-height: 16px;
  pointer-events: none;
}
.pf-detail__reference {
  grid-column: 1 / -1;
  margin-top: 12px;
  color: var(--pf-graphite);
  font-size: 12px;
  line-height: 20px;
}
.pf-shipping__photo {
  position: relative;
  overflow: hidden;
  margin-top: 24px;
  border-radius: 12px;
}
.pf-shipping__photo img {
  width: 100%;
  height: 270px;
  object-fit: cover;
}
.pf-shipping__photo figcaption {
  position: absolute;
  bottom: 10px;
  left: 12px;
  padding: 2px 8px;
  background: rgba(255, 255, 255, .94);
  color: var(--pf-graphite);
  font-size: 10px;
  line-height: 18px;
  border-radius: 3px;
}
.pf-contact__photo {
  width: 100%;
  height: 340px;
  object-fit: cover;
  object-position: 70% center;
  mix-blend-mode: multiply;
}
.pf-gallery__reference {
  margin-top: 12px;
  color: var(--pf-graphite);
  font-size: 11px;
  line-height: 18px;
}
.pf-hero { background: #f7f7f7; }
.pf-hero__card { top: 15%; }
.pf-gallery__item:first-child .pf-gallery__media img { object-position: 70% center; }
.pf-gallery__item:nth-child(2) .pf-gallery__media img { object-position: 80% center; }
@media (hover: hover) and (pointer: fine) {
  .pf-product__quote { opacity: 0; transform: translateY(6px); }
  .pf-product:hover .pf-product__quote,
  .pf-product:focus-within .pf-product__quote { opacity: 1; transform: translateY(0); }
  .pf-product__image { padding-bottom: 24px; }
}
@media (max-width: 1000px) {
  .pf-shipping__inner { gap: 36px; }
}
@media (max-width: 740px) {
  .pf-hero__image { object-fit: contain; object-position: center 82%; }
  .pf-hero__slide picture { background: #fff; }
  .pf-hero__card { top: 24px; box-shadow: none; }
  .pf-shipping__inner { gap: 20px; }
  .pf-shipping__photo img { height: 220px; }
  .pf-product__image { padding: 20px 8px 50px; }
  .pf-product__reference { font-size: 9px; top: 6px; left: 8px; }
  .pf-contact__photo { height: 300px; }
  .pf-collection-banner__image { object-position: 68% center; opacity: .45; }
  .pf-collection-banner::after { background: linear-gradient(90deg, #f7f7f7, rgba(247,247,247,.5)); }
  .pf-cat__image { right: -18px; width: 76%; }
}
'''
p.write_text(s)
sw=Path('public/service-worker.js')
sw.write_text(sw.read_text().replace("const CACHE_NAME = 'brasky-v2';", "const CACHE_NAME = 'brasky-v3';"))
