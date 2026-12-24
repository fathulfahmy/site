import { HomeSplash } from './HomeSplash'
import { SelectedWork } from './SelectedWork'

/** Home page (`/`): editorial splash → selected work. Header/Footer come from the root shell. */
export function HomePage() {
  return (
    <>
      <HomeSplash />
      <SelectedWork />
    </>
  )
}
