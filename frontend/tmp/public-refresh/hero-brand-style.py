from pathlib import Path
import re
p=Path('src/styles/public-funcar.css')
s=p.read_text()
a=s.index('.pf-hero__card {');b=s.index('.pf-hero__dots {',a)
s=s[:a]+'''.pf-hero__card {
  position: absolute;
  z-index: 3;
  top: 50%;
  left: max(40px, calc((100vw - var(--pf-container)) / 2 + 40px));
  width: min(440px, calc(37vw - 32px));
  padding: 0;
  color: var(--pf-blue);
  transform: translateY(-50%);
}

.pf-hero__logo {
  display: block;
  width: clamp(220px, 17vw, 280px);
  height: auto;
  margin-bottom: 16px;
  object-fit: contain;
}

.pf-hero__title {
  color: var(--pf-blue);
  font-size: clamp(26px, 2.4vw, 40px);
  font-weight: 900;
  line-height: 1.12;
  letter-spacing: -0.025em;
}

.pf-site .pf-hero__description {
  max-width: 390px;
  margin-top: 10px;
  color: var(--pf-blue);
  font-size: clamp(20px, 1.55vw, 25px);
  font-weight: 600;
  line-height: 1.35;
  text-wrap: balance;
}

.pf-site .pf-hero__origins {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  color: var(--pf-graphite);
  font-size: 15px;
  font-weight: 500;
  line-height: 24px;
}

.pf-hero__origins span {
  color: var(--pf-red);
}

.pf-site .pf-hero__cta {
  min-height: 46px;
  margin-top: 22px;
  padding-inline: 20px;
  font-size: 13px;
}

.pf-hero__slide--shipping picture {
  left: 39%;
}

'''+s[b:]
# Drop the old small-card mobile presentation and stale late overrides.
a=s.index('  .pf-hero {');b=s.index('  .pf-hero__dots {',a)
s=s[:a]+'''  .pf-hero {
    height: 620px;
    min-height: 0;
    max-height: none;
    aspect-ratio: auto;
    background: #fff;
  }

  .pf-hero__slide picture,
  .pf-hero__slide--shipping picture {
    inset: auto 0 22px;
    height: 345px;
    background: #fff;
  }

  .pf-hero__image {
    object-fit: contain;
    object-position: center bottom;
  }

  .pf-hero__card {
    top: 22px;
    left: 24px;
    width: calc(100% - 48px);
    max-width: 390px;
    padding: 0;
    transform: none;
  }

  .pf-hero__logo {
    width: 180px;
    margin-bottom: 10px;
  }

  .pf-hero__title {
    font-size: 28px;
    line-height: 32px;
  }

  .pf-site .pf-hero__description {
    max-width: 340px;
    margin-top: 8px;
    font-size: 18px;
    line-height: 24px;
  }

  .pf-site .pf-hero__origins {
    gap: 6px;
    margin-top: 10px;
    font-size: 13px;
    line-height: 20px;
  }

  .pf-site .pf-hero__cta {
    min-height: 42px;
    margin-top: 16px;
    font-size: 12px;
  }

'''+s[b:]
s=s.replace(".pf-hero__card { top: 15%; }\n",'')
s=s.replace('  .pf-hero__image { object-fit: cover; object-position: center; }\n','').replace('  .pf-hero__slide picture { background: #fff; }\n','').replace('  .pf-hero__card { top: 24px; box-shadow: none; }\n','')
s=s.replace('@media (max-width: 740px) {\n  .pf-hero__card { width: min(290px, calc(100vw - 48px)); background: transparent; }\n}\n','')
s=s.replace('  .pf-hero__title {\n    font-size: 21px;\n    line-height: 22px;\n  }','  .pf-hero__title {\n    font-size: 26px;\n    line-height: 30px;\n  }')
p.write_text(s)
