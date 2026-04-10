import { useMemo, useState } from 'react'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
    faCartShopping,
    faCircleQuestion,
    faHouse,
    faMagnifyingGlass,
    faRightToBracket,
    faUser,
} from '@fortawesome/free-solid-svg-icons'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth.js'
import { useCart } from '../../context/useCart.js'

const BASE_NAV_ITEMS = [
    { key: 'home', label: 'Home', to: '/', icon: faHouse },
    { key: 'cart', label: 'Cart', to: '/cart', icon: faCartShopping },
    { key: 'help', label: 'Help', to: '/help', icon: faCircleQuestion },
]

const ACCOUNT_NAV_ITEM = {
    authenticated: { key: 'profile', label: 'Profile', to: '/profile', icon: faUser },
    guest: { key: 'login', label: 'Login', to: '/login', icon: faRightToBracket },
}

const SEARCH_CONTEXT_BY_PAGE = {
    home: 'products',
    products: 'products',
    orders: 'orders',
}

const SEARCH_PLACEHOLDER_BY_CONTEXT = {
    products: 'Search products...',
    orders: 'Search orders...',
}

function pageFromPathname(pathname = '/') {
    if (pathname.startsWith('/profile/orders') || pathname.startsWith('/orders')) return 'orders'
    if (pathname.startsWith('/profile/tickets') || pathname.startsWith('/profile')) return 'profile'
    if (pathname.startsWith('/login') || pathname.startsWith('/signup')) return 'login'
    if (pathname.startsWith('/cart')) return 'cart'
    if (pathname.startsWith('/help')) return 'help'
    if (pathname.startsWith('/payment')) return 'payment'
    if (pathname.startsWith('/products')) return 'products'
    return 'home'
}

function normalizePage(page) {
    if (!page) return null
    const lowered = page.toLowerCase().trim()
    if (lowered.startsWith('/')) return pageFromPathname(lowered)
    return lowered
}

function Navbar({
    logoText = 'Azastore',
    activePage,
    onNavigate,
    onSearch,
}) {
    const [searchValue, setSearchValue] = useState('')
    const location = useLocation()
    const { cartItemCount } = useCart()
    const { isAuthenticated } = useAuth()

    const resolvedPage = useMemo(() => {
        const normalized = normalizePage(activePage)
        if (normalized) return normalized
        return pageFromPathname(location.pathname)
    }, [activePage, location.pathname])

    const navItems = useMemo(() => {
        const accountItem = isAuthenticated ? ACCOUNT_NAV_ITEM.authenticated : ACCOUNT_NAV_ITEM.guest
        return [...BASE_NAV_ITEMS, accountItem]
    }, [isAuthenticated])

    const activeNavKey = resolvedPage === 'products'
        ? 'home'
        : resolvedPage === 'orders'
            ? (isAuthenticated ? 'profile' : 'login')
            : resolvedPage
    const searchContext = SEARCH_CONTEXT_BY_PAGE[resolvedPage] ?? null
    const searchVisible = Boolean(searchContext)
    const searchPlaceholder = searchContext ? SEARCH_PLACEHOLDER_BY_CONTEXT[searchContext] : ''

    const handleSearchSubmit = (event) => {
        event.preventDefault()
        if (!searchContext || !onSearch) return
        onSearch(searchValue.trim(), searchContext)
    }

    const handleNavClick = (item) => {
        if (!onNavigate) return
        onNavigate(item)
    }

    return (
        <>
            <Motion.nav
                className="sticky top-0 z-40 border-b border-surface-0/80 bg-base/85 backdrop-blur-xl"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
            >
                <div className="mx-auto hidden w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 md:flex lg:px-8">
                    <Link to="/" className="flex items-center gap-3" onClick={() => handleNavClick(navItems[0])}>
                        <span className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-surface-1 bg-mantle shadow-soft">
                            <img src="/favicon.svg" alt="" className="h-6 w-6 object-contain" />
                        </span>
                        <span className="text-lg font-extrabold tracking-tight text-text">{logoText}</span>
                    </Link>

                    <div className="flex items-center gap-3">
                        {searchVisible && (
                            <form onSubmit={handleSearchSubmit} className="mr-1">
                                <label htmlFor="desktop-nav-search" className="sr-only">Search</label>
                                <div className="flex items-center gap-2 rounded-xl border border-surface-1 bg-mantle px-2 py-1">
                                    <input
                                        id="desktop-nav-search"
                                        type="search"
                                        value={searchValue}
                                        onChange={(event) => setSearchValue(event.target.value)}
                                        placeholder={searchPlaceholder}
                                        className="w-48 bg-transparent px-2 py-1.5 text-sm text-text outline-none placeholder:text-overlay-1 lg:w-60"
                                    />
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-surface-1 bg-base px-3 py-1.5 text-xs font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue"
                                    >
                                        <FontAwesomeIcon icon={faMagnifyingGlass} className="text-[11px]" />
                                        Search
                                    </button>
                                </div>
                            </form>
                        )}

                        {navItems.map((item) => {
                            const isActive = activeNavKey === item.key
                            return (
                                <Link
                                    key={item.key}
                                    to={item.to}
                                    onClick={() => handleNavClick(item)}
                                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                                        isActive
                                            ? 'border-blue/35 bg-blue/12 text-blue'
                                            : 'border-transparent text-subtext-1 hover:border-surface-1 hover:bg-mantle/75 hover:text-text'
                                    }`}
                                >
                                    <FontAwesomeIcon icon={item.icon} className="text-[13px]" />
                                    {item.label}
                                    {item.key === 'cart' && cartItemCount > 0 && (
                                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-blue px-1.5 py-0.5 text-[10px] font-bold leading-none text-crust">
                                            {cartItemCount}
                                        </span>
                                    )}
                                </Link>
                            )
                        })}
                    </div>
                </div>

                <div className="mx-auto flex w-full max-w-6xl items-center px-4 py-3 sm:px-6 md:hidden">
                    <Link to="/" className="inline-flex items-center gap-2" onClick={() => handleNavClick(navItems[0])}>
                        <span className="inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-surface-1 bg-mantle">
                            <img src="/favicon.svg" alt="" className="h-5 w-5 object-contain" />
                        </span>
                        <span className="text-[1rem] font-extrabold tracking-tight text-text">{logoText}</span>
                    </Link>
                </div>

                {searchVisible && (
                    <div className="border-t border-surface-0/80 px-4 py-3 md:hidden sm:px-6">
                        <div className="mx-auto w-full max-w-6xl">
                            <form onSubmit={handleSearchSubmit}>
                                <label htmlFor="mobile-nav-search" className="sr-only">Search</label>
                                <div className="flex items-center gap-2 rounded-xl border border-surface-1 bg-mantle px-2 py-1">
                                    <input
                                        id="mobile-nav-search"
                                        type="search"
                                        value={searchValue}
                                        onChange={(event) => setSearchValue(event.target.value)}
                                        placeholder={searchPlaceholder}
                                        className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-sm text-text outline-none placeholder:text-overlay-1"
                                    />
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-surface-1 bg-base px-3 py-1.5 text-xs font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue"
                                    >
                                        <FontAwesomeIcon icon={faMagnifyingGlass} className="text-[11px]" />
                                        Search
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </Motion.nav>

            <Motion.div
                className="fixed inset-x-0 bottom-0 z-50 border-t border-surface-0/90 bg-base/95 px-2 py-2 shadow-[0_-8px_24px_rgba(76,79,105,0.08)] backdrop-blur-xl md:hidden"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: 'easeOut', delay: 0.05 }}
            >
                <div className="mx-auto grid w-full max-w-6xl grid-cols-4 gap-1">
                    {navItems.map((item) => {
                        const isActive = activeNavKey === item.key
                        return (
                            <Link
                                key={item.key}
                                to={item.to}
                                title={item.label}
                                aria-label={item.label}
                                onClick={() => handleNavClick(item)}
                                className={`relative inline-flex items-center justify-center rounded-xl py-2 transition ${
                                    isActive
                                        ? 'bg-blue/12 text-blue'
                                        : 'text-subtext-1 hover:bg-mantle hover:text-text'
                                }`}
                            >
                                <FontAwesomeIcon icon={item.icon} className="h-5 w-5" />
                                {isActive && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-blue" />}
                                {item.key === 'cart' && cartItemCount > 0 && (
                                    <span className="absolute right-2 top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-blue px-1.5 py-0.5 text-[10px] font-bold leading-none text-crust">
                                        {cartItemCount > 99 ? '99+' : cartItemCount}
                                    </span>
                                )}
                            </Link>
                        )
                    })}
                </div>
            </Motion.div>
        </>
    )
}

export default Navbar