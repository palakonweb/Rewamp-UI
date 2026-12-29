import RewampShowcase from '../components/dashboard/RewampShowcase'

/* /components is the app shell again, at the owner's instruction: the demo
   fills the viewport, the code arrives in a side drawer off the floating
   dock, and the archive is the full-bleed grid rather than a column in a
   document. The sidebar is the documentation page's rail, shared from
   SidebarNav.jsx. DocsShell.jsx stays in place, unrouted, so this is one
   line to switch back. */

export function ComponentsPage({ missing = false }) {
  return (
    <main className="w-full min-h-screen">
      <RewampShowcase missing={missing} />
    </main>
  )
}
