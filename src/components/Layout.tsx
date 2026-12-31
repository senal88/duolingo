import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar, BottomNav, TopBar } from './layout/Chrome'

export default function Layout() {
  const { pathname } = useLocation()
  const areaDaAula =
    pathname.startsWith('/licao') ||
    pathname.startsWith('/revisao') ||
    pathname.startsWith('/desafio') ||
    pathname.startsWith('/historia') ||
    pathname.startsWith('/conversa')

  if (areaDaAula) {
    return (
      <div className="min-h-dvh w-full overflow-x-hidden bg-background">
        <Outlet />
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh w-full justify-center overflow-x-hidden bg-background">
      <div className="flex w-full max-w-[720px] flex-col">
        <Sidebar />
        <main className="w-full px-3 pb-28 pt-2 sm:px-4 lg:pb-16 lg:pl-[280px] lg:pr-8 lg:pt-8">
          <div className="mx-auto w-full max-w-[680px]">
            <TopBar />
            <Outlet />
          </div>
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
