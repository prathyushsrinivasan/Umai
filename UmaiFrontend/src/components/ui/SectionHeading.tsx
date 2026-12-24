import type { ReactNode } from 'react'

import { Icon, type IconName } from './Icon'

/** Section title with its scribbled underline. */
export function SectionHeading({ id, icon, children }: { id?: string; icon: IconName; children: ReactNode }) {
  return (
    <h2 id={id} className="font-display crayon-underline inline-flex items-center gap-2 text-xl text-bark-800">
      <Icon name={icon} className="size-5 text-leaf-500" />
      {children}
    </h2>
  )
}
