import { usePublicSiteSettings } from '../../hooks/usePublicSiteSettings';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import Brand from '../system/Brand';

export default function SiteLogo({ variant='header' }) {
  const {logoUrl} = usePublicSiteSettings();
  const src=resolveMediaUrl(logoUrl);
  if(src && !src.includes('braksy-original.png')) return <img src={src} alt="BRAKSY Repuestos" className={`${variant==='footer'?'h-10':'h-14'} w-auto max-w-[200px] object-contain`} />;
  return <Brand />;
}
