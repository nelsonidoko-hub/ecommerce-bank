import { useMemo } from 'react'
import { resolveTheme, themeStyle, themeClasses, TEMPLATES } from '../utils/themes'
import { pictureIcon, previewSet } from '../utils/pictureIcons'

// A small mock of the storefront (menu, banner, products, footer). It uses the
// same classes and the same kind of wrapper as the real store, so the colours,
// fonts, corners and layout here are what customers will see.
//   theme   - the saved-theme shape: { template, brandColor, headingFont, bodyFont, radius }
//             plus, for Template Studio templates, { recipe, sampleSet }
//   compact - smaller text, for the template thumbnails
function ThemePreview({ theme, compact = false }) {
  const resolved = useMemo(() => resolveTheme(theme), [theme])
  const style = useMemo(() => themeStyle(resolved), [resolved])
  const { layout } = resolved

  const text = compact ? 'text-[8px]' : 'text-xs'
  const headline = compact ? 'text-[11px]' : 'text-xl'
  const pad = compact ? 'px-2 py-1.5' : 'px-4 py-3'

  const bannerPad = {
    compact: compact ? 'px-3 py-2' : 'px-6 py-6',
    slim: compact ? 'px-3 py-1.5' : 'px-6 py-4',
  }[layout.hero] || (compact ? 'px-3 py-4' : 'px-6 py-10')

  // Dummy products with pictures that show what they are, matched to the
  // kind of shop, so anyone can tell at a glance what the template is for
  const set = previewSet(theme?.sampleSet || (TEMPLATES[theme?.template] ? theme.template : 'classic'), theme?.samples)
  // Real photos from the Template Studio, where the template has them
  const photos = theme?.pictures && typeof theme.pictures === 'object' ? theme.pictures : {}
  const products = set.products.map(([name, price, note, own]) => ({ name, price, note, icon: pictureIcon(name), photo: own || photos.products?.[name] || '' }))
  const tint = resolved.brand || '#155dfc'
  const pictureStyle = { background: `linear-gradient(135deg, ${tint}22, ${tint}55)` }
  const photoStyle = (url) => ({ backgroundImage: `url("${url}")`, backgroundSize: 'cover', backgroundPosition: 'center' })
  const iconSize = compact ? 'text-[14px]' : 'text-3xl'
  // Dense templates show four across in the preview, the rest three
  const shown = layout.columns >= 5 || layout.rows === 'slider' ? products : products.slice(0, 3)
  const gridCols = layout.columns >= 5 ? 'grid-cols-4' : 'grid-cols-3'
  const btn = compact ? 'px-1.5 py-0.5' : 'px-3 py-1'

  const cardClass = {
    standard: compact ? 'p-0.5' : 'p-1',
    borderless: '',
    bordered: `border-2 border-gray-900 ${compact ? 'p-0.5' : 'p-1'}`,
    compact: `rounded-md border border-gray-200 ${compact ? 'p-0.5' : 'p-1'}`,
    centered: 'text-center',
    spec: `rounded-md border border-gray-200 bg-[#ffffff] ${compact ? 'p-0.5' : 'p-1.5'}`,
    tile: `rounded-2xl bg-blue-50 ${compact ? 'p-1' : 'p-2'}`,
  }[layout.card] || ''

  const imageClass = {
    compact: 'aspect-square rounded-md bg-gray-200',
    spec: 'aspect-square rounded-md bg-gray-100',
    tile: 'aspect-square rounded-xl bg-[#ffffff]',
    centered: 'aspect-[4/5] rounded-xl bg-blue-100',
  }[layout.card] || 'aspect-[3/4] rounded-md bg-gray-200'

  // The add button each card style uses
  function addButton() {
    switch (layout.card) {
      case 'compact':
        return <span className={`mt-1 block rounded-md bg-blue-600 text-center text-white ${btn}`}>Add</span>
      case 'spec':
        return <span className={`mt-1 block rounded-md bg-blue-600 text-center text-white ${btn}`}>Add to cart</span>
      case 'centered':
        return (
          <span className={`mt-1 inline-block rounded-full border border-blue-600 text-blue-600 ${btn}`}>
            Add to bag
          </span>
        )
      case 'tile':
        return (
          <span
            className={`mt-1 ml-auto flex items-center justify-center rounded-full bg-blue-600 font-bold text-white ${
              compact ? 'h-3 w-3' : 'h-6 w-6'
            }`}
          >
            +
          </span>
        )
      default:
        return <span className={`mt-1 inline-block rounded-md bg-gray-900 text-white ${btn}`}>Add</span>
    }
  }

  // Structure: packs' custom menus look like the standard one in this preview
  const nav = ['centered', 'search'].includes(layout.nav) ? layout.nav : 'standard'
  const home = layout.home

  // The four other service looks: a mini drawing of each one's homepage
  const sm = (big, small) => (compact ? small : big)
  if (home === 'noir') {
    return (
      <div className={`${themeClasses(resolved)} ${text} pointer-events-none select-none overflow-hidden bg-[#0f0e0c] text-[#f4efe6]`} style={style} aria-hidden="true">
        <div className={`flex items-center justify-between border-b border-[#c8a96a]/30 ${pad}`}>
          <span className="font-poppins">YOUR STORE</span>
          <span className={`border border-[#c8a96a] text-[#c8a96a] ${sm('px-3 py-1', 'px-1 text-[6px]')}`}>BOOK</span>
        </div>
        <div className={`text-center ${sm('px-6 py-12', 'px-2 py-5')}`} style={photos.hero ? { ...photoStyle(photos.hero), boxShadow: 'inset 0 0 0 999px rgba(0,0,0,0.6)' } : undefined}>
          <p className={`text-[#c8a96a] ${sm('text-[10px] tracking-[0.3em]', 'text-[5px]')}`}>STUDIO</p>
          <h2 className={`font-poppins ${headline}`}>{set.banner}</h2>
          <span className={`mx-auto mt-2 block h-px bg-[#c8a96a] ${sm('w-12', 'w-5')}`} />
        </div>
        <div className={`grid grid-cols-3 gap-px bg-[#c8a96a]/30 ${sm('m-5', 'm-2')}`}>
          {products.slice(0, 3).map((p) => (
            <div key={p.name} className={`bg-[#161411] ${sm('p-3', 'p-1')}`}>
              <p className="truncate font-poppins">{p.name}</p>
              <p className="text-[#c8a96a]">{p.price}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (home === 'firm') {
    return (
      <div className={`${themeClasses(resolved)} ${text} pointer-events-none select-none overflow-hidden border border-gray-200 bg-white text-gray-900`} style={style} aria-hidden="true">
        <div className={`flex items-center justify-between border-b border-gray-200 ${pad}`}>
          <span className="font-poppins font-bold">YOUR STORE</span>
          <span className={`rounded bg-blue-600 font-semibold text-white ${sm('px-3 py-1', 'px-1 text-[6px]')}`}>Proposal</span>
        </div>
        <div className={`grid grid-cols-2 items-center gap-2 bg-gray-50 ${sm('p-6', 'p-2')}`}>
          <div>
            <h2 className={`font-poppins font-bold leading-tight ${headline}`}>{set.banner}</h2>
            <p className={`mt-1 text-blue-600 ${sm('', 'text-[6px]')}`}>✓ On time ✓ Insured</p>
          </div>
          <div className={`rounded-md ${sm('h-24', 'h-10')}`} style={photos.hero ? photoStyle(photos.hero) : pictureStyle} />
        </div>
        <div className={`grid grid-cols-3 gap-2 ${sm('p-5', 'p-2')}`}>
          {products.slice(0, 3).map((p, i) => (
            <div key={p.name} className={`rounded-md ${i === 1 ? 'ring-2 ring-blue-600' : 'ring-1 ring-gray-200'} ${sm('p-3', 'p-1')}`}>
              <p className="truncate font-semibold">{p.name}</p>
              <p className="font-bold">{p.price}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (home === 'gentle') {
    return (
      <div className={`${themeClasses(resolved)} ${text} pointer-events-none select-none overflow-hidden bg-white text-gray-900`} style={style} aria-hidden="true">
        <div className={`flex items-center justify-between ${pad}`}>
          <span className="font-poppins font-semibold">YOUR STORE</span>
          <span className={`rounded-full bg-blue-600 text-white ${sm('px-3 py-1', 'px-1 text-[6px]')}`}>Book</span>
        </div>
        <div className={`flex items-center gap-2 bg-blue-50 ${sm('p-6', 'p-2')}`}>
          <h2 className={`flex-1 font-poppins font-semibold leading-tight ${headline}`}>{set.banner}</h2>
          <div className={`rounded-full ${sm('h-20 w-20', 'h-9 w-9')}`} style={photos.hero ? photoStyle(photos.hero) : pictureStyle} />
        </div>
        <div className={`grid grid-cols-3 gap-2 ${sm('p-5', 'p-2')}`}>
          {products.slice(0, 3).map((p, i) => (
            <div key={p.name} className={`rounded-2xl text-center ${['bg-blue-50', 'bg-amber-50', 'bg-emerald-50'][i]} ${sm('p-3', 'p-1')}`}>
              <p className="truncate font-semibold">{p.name}</p>
              <p>{p.price}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (home === 'bright') {
    return (
      <div className={`${themeClasses(resolved)} ${text} pointer-events-none select-none overflow-hidden border-2 border-gray-900 bg-white text-gray-900`} style={style} aria-hidden="true">
        <div className={`flex items-center justify-between border-b-2 border-gray-900 ${pad}`}>
          <span className="font-poppins uppercase">YOUR STORE</span>
          <span className={`border-2 border-gray-900 bg-[#FDE047] font-bold ${sm('px-2 py-0.5', 'px-1 text-[6px]')}`}>QUOTE</span>
        </div>
        <div className={`grid grid-cols-2 items-center gap-2 ${sm('p-5', 'p-2')}`}>
          <h2 className={`font-poppins uppercase leading-none ${headline}`}>{set.banner}</h2>
          <div className={`border-2 border-gray-900 ${sm('h-24 shadow-[4px_4px_0_0_#111]', 'h-10 shadow-[2px_2px_0_0_#111]')}`} style={photos.hero ? photoStyle(photos.hero) : pictureStyle} />
        </div>
        <div className={`bg-gray-900 font-poppins uppercase text-white ${sm('px-5 py-1.5', 'px-2 py-0.5 text-[6px]')}`}>Vetted ✦ Insured ✦ Same week</div>
        <div className={`grid grid-cols-3 gap-2 bg-[#FDE047] ${sm('p-5', 'p-2')}`}>
          {products.slice(0, 3).map((p) => (
            <div key={p.name} className={`border-2 border-gray-900 bg-white ${sm('p-2', 'p-1')}`}>
              <p className="truncate font-poppins uppercase">{p.name}</p>
              <p className="font-bold">{p.price}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // The Services homepage (storefront/packs/services): its own menu, a dark
  // full-width banner, a promises strip and package cards
  if (home === 'services') {
    const box = (i) => (products[i]?.photo ? photoStyle(products[i].photo) : pictureStyle)
    return (
      <div className={`${themeClasses(resolved)} ${text} pointer-events-none select-none overflow-hidden border border-gray-200 bg-white text-gray-900`} style={style} aria-hidden="true">
        <div className={`flex items-center justify-between border-b border-gray-100 ${pad}`}>
          <span className="font-poppins font-extrabold">YOUR STORE</span>
          <span className={`rounded-md bg-gray-900 font-bold text-white ${compact ? 'px-1.5 py-0.5 text-[7px]' : 'px-3 py-1.5'}`}>Get a free quote</span>
        </div>
        <div className={`relative bg-gray-900 text-white ${compact ? 'px-2 py-4' : 'px-6 py-12'}`} style={photos.hero ? { ...photoStyle(photos.hero), boxShadow: 'inset 0 0 0 999px rgba(11,19,64,0.6)' } : undefined}>
          <h2 className={`font-poppins max-w-[70%] font-extrabold leading-tight ${headline}`}>{set.banner}</h2>
          <span className={`mt-2 inline-block rounded-md bg-blue-600 font-bold text-white ${compact ? 'px-1.5 py-0.5 text-[7px]' : 'px-4 py-2'}`}>Book a free inspection</span>
        </div>
        <div className={`grid grid-cols-3 bg-gray-900 text-white/80 ${compact ? 'gap-1 px-2 py-1 text-[6px]' : 'gap-3 px-6 py-3 text-xs'}`} style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <span>Free inspection</span>
          <span>Labour included</span>
          <span>After-care</span>
        </div>
        <div className={`grid grid-cols-3 bg-gray-50 ${compact ? 'gap-1 p-2' : 'gap-3 p-5'}`}>
          <div className="rounded-md" style={box(0)} />
          {products.slice(0, 2).map((p, i) => (
            <div key={p.name} className={`rounded-md ${i === 1 ? 'bg-gray-900 text-white' : 'border border-gray-200 bg-white'} ${compact ? 'p-1' : 'p-3'}`}>
              <p className="font-poppins truncate font-bold">{p.name}</p>
              <p className={`font-extrabold ${compact ? 'text-[9px]' : 'text-lg'}`}>{p.price}</p>
              <span className={`mt-1 block rounded text-center font-bold ${i === 1 ? 'bg-blue-600 text-white' : 'border border-gray-900'} ${compact ? 'text-[6px]' : 'py-1 text-[10px]'}`}>Request</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const footerClass =
    layout.footer === 'light'
      ? 'border-t border-gray-200 bg-white text-gray-500'
      : 'bg-[#1f1f1f] text-gray-300'

  return (
    <div
      className={`${themeClasses(resolved)} ${text} pointer-events-none select-none overflow-hidden border border-gray-200 bg-white text-gray-900`}
      style={style}
      aria-hidden="true"
    >
      {/* Menu bar: the template's menu style */}
      {nav === 'centered' ? (
        <div className={`border-b border-gray-200 text-center ${pad}`}>
          <div className="flex items-center justify-between">
            <span />
            <span className={`font-poppins font-bold ${compact ? 'text-[11px] tracking-[0.2em]' : 'text-xl tracking-[0.25em]'}`}>YOUR STORE</span>
            <span className="font-poppins text-gray-600">Cart (0)</span>
          </div>
          <div className="font-poppins mt-1 flex justify-center gap-3 text-gray-600">
            <span>{set.menu[0]}</span>
            <span>{set.menu[1]}</span>
          </div>
        </div>
      ) : nav === 'search' ? (
        <div className="border-b border-gray-200">
          <div className={`flex items-center gap-2 ${pad}`}>
            <span className="font-poppins shrink-0 font-bold">YOUR STORE</span>
            <span className={`flex-1 rounded-md border border-gray-300 text-gray-400 ${compact ? 'px-1 text-[8px]' : 'px-3 py-1'}`}>Search products…</span>
            <span className="font-poppins shrink-0 text-gray-600">Cart (0)</span>
          </div>
          <div className={`font-poppins flex gap-3 border-t border-gray-100 text-gray-600 ${compact ? 'px-2 py-0.5' : 'px-4 py-1.5'}`}>
            <span>{set.menu[0]}</span>
            <span>{set.menu[1]}</span>
          </div>
        </div>
      ) : (
      <div className={`flex items-center justify-between border-b border-gray-200 ${pad}`}>
        <div className="font-poppins flex gap-2 text-gray-600">
          <span>{set.menu[0]}</span>
          <span>{set.menu[1]}</span>
        </div>
        <span className="font-poppins font-bold tracking-wide">YOUR STORE</span>
        <span className="font-poppins text-gray-600">Cart (0)</span>
      </div>
      )}

      {/* Banner: full, compact, slim, split screen, or none */}
      {layout.hero === 'none' ? null : layout.hero === 'split' ? (
        <div className="grid grid-cols-2">
          <div className={compact ? 'h-16' : 'h-48'} style={photos.hero ? photoStyle(photos.hero) : pictureStyle} />
          <div className={`flex flex-col justify-center ${compact ? 'px-2' : 'px-6'}`}>
            <h2 className={`font-poppins font-bold ${headline}`}>{set.banner}</h2>
            <p className="mt-1 text-gray-500">Shop the new collection</p>
            <span className={`mt-2 self-start bg-gray-900 text-white ${compact ? 'px-1.5 py-0.5' : 'px-4 py-2'}`}>Shop now</span>
          </div>
        </div>
      ) : (
        <>
      <div className={`bg-gray-700 text-center text-white ${bannerPad}`} style={photos.hero ? { ...photoStyle(photos.hero), boxShadow: 'inset 0 0 0 999px rgba(0,0,0,0.35)' } : undefined}>
        {!photos.hero && <p className={compact ? 'text-[10px] leading-none' : 'text-2xl leading-none'}>{products.slice(0, 3).map((p) => p.icon).join(' ')}</p>}
        <h2 className={`font-poppins mt-1 font-bold ${headline}`}>{set.banner}</h2>
        <p className="mt-1 opacity-80">Shop the new collection</p>
        <span
          className={`mt-2 inline-block rounded-md bg-blue-600 text-white ${
            compact ? 'px-2 py-1' : 'px-4 py-2'
          }`}
        >
          Shop Now
        </span>
      </div>
        </>
      )}

      {/* Lookbook homepage: big category photos first */}
      {home === 'lookbook' && (
        <div className={`grid grid-cols-2 gap-1 ${compact ? 'p-1' : 'p-3'}`}>
          {set.menu.map((label, i) => (
            <div key={label} className={`relative flex items-end ${compact ? 'h-12' : 'h-32'}`} style={products[i]?.photo ? photoStyle(products[i].photo) : pictureStyle}>
              <span className={`w-full bg-black/40 font-semibold text-white ${compact ? 'px-1 text-[8px]' : 'px-2 py-1'}`}>{label}</span>
            </div>
          ))}
        </div>
      )}

      {/* "Shop by category" strip, in the template's style */}
      {home !== 'lookbook' && layout.categories && layout.categories !== 'none' && (
        <div className={`flex gap-1 overflow-hidden ${compact ? 'px-2 pt-2' : 'px-4 pt-4'} ${layout.categories === 'banners' ? 'grid grid-cols-2' : ''}`}>
          {set.menu.slice(0, layout.categories === 'banners' ? 2 : 4).map((label, i) =>
            layout.categories === 'chips' ? (
              <span key={label} className={`shrink-0 rounded-full border border-gray-300 ${compact ? 'px-1 text-[7px]' : 'px-2 py-0.5'}`}>{label}</span>
            ) : layout.categories === 'circles' ? (
              <div key={label} className="shrink-0 text-center">
                <div className={`mx-auto rounded-full ${compact ? 'h-5 w-5' : 'h-10 w-10'}`} style={products[i]?.photo ? photoStyle(products[i].photo) : pictureStyle} />
                <span className={compact ? 'text-[6px]' : 'text-[10px]'}>{label}</span>
              </div>
            ) : (
              <div key={label} className={`relative flex flex-1 items-end rounded-md ${layout.categories === 'banners' ? (compact ? 'h-6' : 'h-14') : compact ? 'h-8' : 'h-20'}`} style={products[i]?.photo ? photoStyle(products[i].photo) : pictureStyle}>
                <span className={`w-full bg-black/40 font-semibold text-white ${compact ? 'px-0.5 text-[6px]' : 'px-1.5 text-[10px]'}`}>{label}</span>
              </div>
            )
          )}
        </div>
      )}

      {/* Products: menu rows or a grid of cards, with a category sidebar in a
          sidebar catalog, or one big product in a single-product homepage */}
      {home === 'spotlight' ? (
        <div className={`grid grid-cols-2 items-center gap-2 ${compact ? 'p-2' : 'p-5'}`}>
          <div className={compact ? 'h-16' : 'h-40'} style={products[0]?.photo ? photoStyle(products[0].photo) : pictureStyle} />
          <div>
            <p className="font-poppins font-bold">{products[0]?.name}</p>
            <p className="mt-1 text-gray-600">{products[0]?.price}</p>
            <span className={`mt-2 inline-block bg-blue-600 text-white ${compact ? 'px-1.5 py-0.5' : 'px-4 py-2'}`}>Buy now</span>
          </div>
        </div>
      ) : (
        <div className={home === 'sidebar' ? 'flex' : ''}>
          {home === 'sidebar' && (
            <div className={`shrink-0 border-r border-gray-200 text-gray-600 ${compact ? 'w-10 space-y-0.5 p-1 text-[7px]' : 'w-28 space-y-1 p-3'}`}>
              <p className="font-semibold text-gray-400">Categories</p>
              <p>All products</p>
              <p>{set.menu[0]}</p>
              <p>{set.menu[1]}</p>
            </div>
          )}
          <div className={home === 'sidebar' ? 'min-w-0 flex-1' : ''}>
      {layout.grid === 'list' ? (
        <div className={compact ? 'px-2 py-1' : 'px-4 py-2'}>
          {products.map((product) => (
            <div
              key={product.name}
              className={`flex items-center gap-2 border-b border-gray-200 ${
                compact ? 'py-1' : 'py-2'
              }`}
            >
              <div
                className={`flex shrink-0 items-center justify-center rounded-md ${compact ? 'h-5 w-5 text-[10px]' : 'h-10 w-10 text-xl'}`}
                style={product.photo ? photoStyle(product.photo) : pictureStyle}
              >
                {!product.photo && product.icon}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-epilogue truncate font-semibold">{product.name}</h3>
                <p className="truncate text-gray-500">{product.note}</p>
              </div>
              <span className="font-semibold">{product.price}</span>
              <span
                className={`rounded-md bg-blue-600 text-white ${
                  compact ? 'px-1.5 py-0.5' : 'px-3 py-1'
                }`}
              >
                Add
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className={compact ? 'p-2' : 'p-4'}>
          {layout.search && (
            <div className={`mb-2 flex gap-1`}>
              <span className={`flex-1 rounded-md border border-gray-300 bg-[#ffffff] text-gray-400 ${btn}`}>
                Search products...
              </span>
              <span className={`rounded-md bg-blue-600 text-white ${btn}`}>Search</span>
            </div>
          )}
          {layout.rows === 'shelf' ? (
            <div className="grid grid-cols-2 gap-1">
              {products.slice(0, 4).map((product) => (
                <div key={product.name} className="flex items-center gap-1 rounded-md border border-gray-200 p-1">
                  <div className={`flex shrink-0 items-center justify-center rounded ${compact ? 'h-4 w-4 text-[8px]' : 'h-9 w-9 text-lg'}`} style={product.photo ? photoStyle(product.photo) : pictureStyle}>
                    {!product.photo && product.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate">{product.name}</p>
                    <p className="font-bold">{product.price}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : layout.rows === 'spotlight' ? (
            <div className="grid grid-cols-2 gap-2">
              <div className={`flex items-end rounded-md ${compact ? 'h-16' : 'h-36'}`} style={products[0]?.photo ? photoStyle(products[0].photo) : pictureStyle}>
                <span className={`w-full bg-black/40 font-semibold text-white ${compact ? 'px-0.5 text-[6px]' : 'px-2 py-1'}`}>{products[0]?.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {products.slice(1, 5).map((product) => (
                  <div key={product.name} className={`flex items-center justify-center rounded-md ${iconSize}`} style={product.photo ? photoStyle(product.photo) : pictureStyle}>
                    {!product.photo && product.icon}
                  </div>
                ))}
              </div>
            </div>
          ) : (
          <div className={`${layout.rows === 'slider' ? 'flex overflow-hidden [&>*]:w-[38%] [&>*]:shrink-0' : `grid ${gridCols}`} ${layout.card === 'compact' ? 'gap-1' : 'gap-2'}`}>
            {shown.map((product) => (
              <div key={product.name} className={cardClass}>
                <div className={`${imageClass} flex items-center justify-center ${iconSize}`} style={product.photo ? photoStyle(product.photo) : pictureStyle}>
                  {!product.photo && product.icon}
                </div>
                {layout.card === 'compact' ? (
                  <>
                    <p className="mt-1 font-bold">{product.price}</p>
                    <h3 className="font-epilogue truncate text-gray-600">{product.name}</h3>
                  </>
                ) : (
                  <>
                    <h3 className={`font-epilogue mt-1 truncate font-semibold ${layout.card === 'centered' ? 'font-poppins' : ''}`}>
                      {product.name}
                    </h3>
                    <p className={layout.card === 'spec' ? 'font-bold' : 'text-gray-600'}>{product.price}</p>
                  </>
                )}
                {addButton()}
              </div>
            ))}
          </div>
          )}
        </div>
      )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className={`flex justify-center gap-3 ${footerClass} ${compact ? 'py-1' : 'py-3'}`}>
        <span>FAQ</span>
        <span>Shipping</span>
        <span>Contact</span>
      </div>
    </div>
  )
}

export default ThemePreview