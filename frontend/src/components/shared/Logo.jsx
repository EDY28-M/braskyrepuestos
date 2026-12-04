// Config Imports
import themeConfig from '@/configs/themeConfig'

const Logo = ({ className, compact = false }) => {
  return (
    <div className={`flex items-center gap-2.5 ${className || ''}`}>
      <span className='bg-background ring-border flex size-8.5 shrink-0 items-center justify-center overflow-hidden rounded-lg p-1 ring-1'>
        <img src='/brand/braksy-original.png' alt='BRAKSY' className='size-full object-contain' />
      </span>
      {!compact && <span className='text-xl font-bold'>{themeConfig.templateName}</span>}
    </div>
  )
}

export default Logo
