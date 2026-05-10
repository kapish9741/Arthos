import previewHtml from './preview.html?raw'
import sectionsHtml from './sections.html?raw'
import './home.css'

// The home page's Juice design, used as-is from our own static markup:
// the markets dashboard preview (shown inside the hero) and the sections below the hero.
// Their demo script and scroll animations are started by useHomeMotion once both are mounted.

export function HomePreview() {
  return <div className="home-j home-j-in-hero" dangerouslySetInnerHTML={{ __html: previewHtml }} />
}

export default function HomeSections() {
  return <div className="home-j" dangerouslySetInnerHTML={{ __html: sectionsHtml }} />
}
