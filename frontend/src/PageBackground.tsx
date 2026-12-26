import { useLocation } from 'react-router-dom'
import { pageFor } from './backgrounds/scenes'
import BackgroundLayer from './backgrounds/BackgroundLayer'

/** Chooses the background from the current route. Only the page group changes it, so moving between dashboard sections never restarts it. */
export default function PageBackground() {
  const { pathname } = useLocation()
  const page = pageFor(pathname)
  return <BackgroundLayer key={page} page={page} />
}
