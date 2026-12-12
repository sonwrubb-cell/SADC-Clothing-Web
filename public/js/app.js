(() => {
  const PRODUCTS = window.SADC_PRODUCTS || [];
  const CONFIG = window.SADC_CONFIG || {};
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
  const money = n => new Intl.NumberFormat('vi-VN').format(n) + '₫';
  const asset = name => `/assets/products/${name}`;
  const cartKey = 'sadc_bw_cart_v1';
  const favKey = 'sadc_bw_favorites_v1';
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  let cart = read(cartKey, []);
  let selectedProduct = null;
  let selectedSize = '';
  let selectedColor = '';
  const query = new URLSearchParams(location.search);
  const newArrivals = query.get('chon') === 'moi';
  const clothingProducts = PRODUCTS.filter(product =>
    product.category !== 'Phụ kiện' && (!newArrivals || product.tag === 'Mới' || product.tag === 'New drop')
  );
  let activeFilter = query.get('nhom') || 'Tất cả';
  let searchText = query.get('q') || '';
  let sortMode = 'newest';

  const icon = (name) => {
    const paths = {
      bag:'<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
      menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
      close:'<path d="m6 6 12 12M18 6 6 18"/>',
      search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/>',
      arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
      truck:'<path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
      refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 11.8-2L20 12M4 12l2.7 5a7 7 0 0 0 11.8-2"/>',
      shield:'<path d="M12 3 20 6v5c0 5-3.3 8.4-8 10-4.7-1.6-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
      pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
      phone:'<path d="M7 3h3l1.4 4-2 1.5a16 16 0 0 0 6.1 6.1l1.5-2L21 14v3c0 1.1-.9 2-2 2C10 19 5 14 5 5c0-1.1.9-2 2-2Z"/>',
      mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
      heart:'<path d="M20.8 8.8c0 5-8.8 11-8.8 11s-8.8-6-8.8-11A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.8 2.8Z"/>',
      trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||''}</svg>`;
  };
  const cartCount = () => cart.reduce((sum, item) => sum + item.qty, 0);
  const setCart = next => { cart = next; write(cartKey, cart); updateCartBadge(); };
  const updateCartBadge = () => { const el = $('#cart-count'); if (el) el.textContent = cartCount(); };
  const toast = message => { const root = $('#toast-root'); if(!root) return; root.innerHTML = `<div class="toast">${message}</div>`; setTimeout(()=>root.innerHTML='',2200); };
  const statusClass = status => status === 'Còn hàng' ? 'in-stock' : status.startsWith('Đặt trước') ? 'preorder' : 'sold-out';
  const getProduct = id => PRODUCTS.find(p => p.id === id);

  function header() {
    const current = document.body.dataset.page;
    const links = [
      ['san-pham.html?nhom=Nam', 'Đồ nam', 'products', 'Nam'],
      ['san-pham.html?nhom=Nữ', 'Đồ nữ', 'products', 'Nữ'],
      ['san-pham.html?nhom=Unisex', 'Unisex', 'products', 'Unisex'],
      ['phu-kien.html', 'Phụ kiện', 'accessories'],
      ['phoi-do.html', 'Phối đồ', 'lookbook'],
      ['ve-chung-toi.html', 'Về SADC', 'about']
    ];
    const nav = links.map(([href, label, page, group]) =>
      `<a href="/${href}" data-nav-page="${page}"${group ? ` data-nav-group="${group}"` : ''}>${label}</a>`
    ).join('');
    $('#site-header').innerHTML = `
      <header class="site-header"><div class="header-inner">
        <a class="brand" href="/index.html" aria-label="SADC trang chủ"><img class="brand-mark" src="/assets/brand/sadc-mark.svg" alt=""><span><span class="brand-word">SADC</span><small class="brand-sub">CLOTHING / STUDIO</small></span></a>
        <nav class="main-nav" aria-label="Điều hướng chính">${nav}</nav>
        <div class="header-actions">
          <form class="header-search" action="/san-pham.html" role="search">
            <input type="search" id="header-search" name="q" aria-label="Tìm quần áo SADC" placeholder="Tìm quần áo">
            <button type="submit" aria-label="Tìm kiếm">${icon('search')}</button>
          </form>
          <a class="icon-btn header-search-shortcut" href="/san-pham.html#product-search" aria-label="Tìm sản phẩm">${icon('search')}</a>
          <a class="icon-btn" href="/gio-hang.html" data-nav-page="cart" aria-label="Giỏ hàng">${icon('bag')}<span class="cart-count" id="cart-count">${cartCount()}</span></a>
          <button class="icon-btn menu-toggle" type="button" id="menu-toggle" aria-label="Mở menu" aria-expanded="false" aria-controls="mobile-nav">${icon('menu')}</button>
        </div>
      </div><nav class="mobile-nav" id="mobile-nav" aria-label="Menu điện thoại">${nav}<a href="/lien-he.html" data-nav-page="contact">Liên hệ</a><a href="/gio-hang.html" data-nav-page="cart">Giỏ hàng</a></nav></header>
      <div class="announcement">${CONFIG.announcement || 'TỰ TIN VỚI CHẤT RIÊNG · SADC CLOTHING'}</div>`;
    if (current === 'products') $('#header-search').value = searchText;
    updateNavigation();
    const toggle = $('#menu-toggle');
    toggle.addEventListener('click', () => {
      const open = $('#mobile-nav').classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
      toggle.innerHTML = icon(open ? 'close' : 'menu');
    });
  }

  function updateNavigation() {
    $$('[data-nav-page]').forEach(link => {
      const { navPage, navGroup } = link.dataset;
      const current = navPage === document.body.dataset.page && (!navGroup || navGroup === activeFilter);
      if (current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function footer() {
    $('#site-footer').innerHTML = `<footer class="footer"><div class="container"><div class="footer-grid">
      <div class="footer-brand"><a class="brand" href="/index.html"><img class="brand-mark" src="/assets/brand/sadc-mark.svg" alt=""><span><span class="brand-word">SADC</span><small class="brand-sub" style="color:#999">CLOTHING / STUDIO</small></span></a><p>Thời trang cho nhịp sống mỗi ngày. Đơn giản trong thiết kế, tự do trong cách bạn thể hiện.</p></div>
      <div><h4>Khám phá</h4><div class="footer-links"><a href="/san-pham.html">Tất cả sản phẩm</a><a href="/san-pham.html?nhom=Nam">Nam</a><a href="/san-pham.html?nhom=Nữ">Nữ</a><a href="/san-pham.html?nhom=Unisex">Unisex</a><a href="/phu-kien.html">Phụ kiện</a></div></div>
      <div><h4>Thông tin</h4><div class="footer-links"><a href="/phoi-do.html">Phối đồ</a><a href="/ve-chung-toi.html">Về SADC</a><a href="/lien-he.html">Liên hệ</a><a href="/gio-hang.html">Giỏ hàng</a><span>Chính sách sẽ được cập nhật</span></div></div>
      <div><h4>Hỗ trợ</h4><div class="footer-links"><span>Thông tin liên hệ đang cập nhật</span><span>Giao hàng toàn quốc</span><span>Hỗ trợ đổi trả 7 ngày*</span></div></div>
    </div><div class="footer-bottom"><span>© ${new Date().getFullYear()} SADC CLOTHING. ALL RIGHTS RESERVED.</span><span>THIẾT KẾ CHO CHẤT RIÊNG.</span></div></div></footer>`;
  }

  function productCard(p) {
    const sold = p.status === 'Hết hàng';
    const favs = read(favKey,[]);
    return `<article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${asset(p.image)}" alt="${p.name}" loading="lazy">
        <span class="product-badge">${p.tag}</span>
        <button class="favorite-btn ${favs.includes(p.id)?'is-favorite':''}" data-favorite="${p.id}" aria-label="Yêu thích ${p.name}">${icon('heart')}</button>
      </div>
      <div class="product-info"><div class="product-type">${p.category} / ${p.type}</div><h3 class="product-name">${p.name}</h3>
        <div class="product-price-row"><span class="product-price">${money(p.price)}</span>${p.oldPrice?`<span class="product-old-price">${money(p.oldPrice)}</span>`:''}</div>
        <div class="product-status ${statusClass(p.status)}">${p.status}${p.status==='Còn hàng'?` · ${p.stock} sản phẩm`:''}</div>
        <div class="product-actions"><button class="button outline" data-view-product="${p.id}">Xem chi tiết</button>${sold?'':`<button class="button" data-quick-add="${p.id}">Chọn mua</button>`}</div>
      </div>
    </article>`;
  }

  function bindProductButtons(root=document) {
    $$('[data-view-product],[data-quick-add]',root).forEach(btn=>btn.addEventListener('click',()=>openProductModal(btn.dataset.viewProduct||btn.dataset.quickAdd)));
    $$('[data-favorite]',root).forEach(btn=>btn.addEventListener('click',()=>{const favs=read(favKey,[]);const id=btn.dataset.favorite;const next=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];write(favKey,next);btn.classList.toggle('is-favorite',next.includes(id));toast(next.includes(id)?'Đã thêm vào yêu thích':'Đã bỏ yêu thích');}));
  }

  function openProductModal(id) {
    const p=getProduct(id);if(!p)return;
    if(p.status==='Hết hàng'){toast('Sản phẩm hiện đã hết hàng');return;}
    selectedProduct=p;selectedSize=p.sizes[0]||'Một cỡ';selectedColor=p.colors[0]||'Mặc định';
    renderProductModal();
  }
  function renderProductModal() {
    const p=selectedProduct;if(!p)return;
    $('#modal-root').innerHTML=`<div class="modal-backdrop" id="modal-backdrop"><section class="product-modal" role="dialog" aria-modal="true" aria-label="Chi tiết ${p.name}"><button class="modal-close" id="modal-close" aria-label="Đóng">×</button><div class="modal-image"><img src="${asset(p.image)}" alt="${p.name}"></div><div class="modal-content"><div class="product-type">${p.category} / ${p.type}</div><h2>${p.name}</h2><div class="modal-price">${money(p.price)}</div><p>${p.description}</p><div class="option-label">Kích thước</div><div class="option-list">${p.sizes.map(s=>`<button class="option-chip ${s===selectedSize?'selected':''}" data-size="${s}">${s}</button>`).join('')}</div><div class="option-label">Màu sắc</div><div class="option-list">${p.colors.map(c=>`<button class="option-chip ${c===selectedColor?'selected':''}" data-color="${c}">${c}</button>`).join('')}</div><p class="product-status ${statusClass(p.status)}">${p.status}</p><button class="button full" id="modal-add">Thêm vào giỏ hàng · ${money(p.price)}</button></div></section></div>`;
    $('#modal-close').addEventListener('click',closeModal);
    $('#modal-backdrop').addEventListener('click',e=>{if(e.target.id==='modal-backdrop')closeModal();});
    $$('[data-size]').forEach(b=>b.addEventListener('click',()=>{selectedSize=b.dataset.size;renderProductModal();}));
    $$('[data-color]').forEach(b=>b.addEventListener('click',()=>{selectedColor=b.dataset.color;renderProductModal();}));
    $('#modal-add').addEventListener('click',()=>{addToCart(p.id,selectedSize,selectedColor);closeModal();});
  }
  function closeModal(){ $('#modal-root').innerHTML=''; selectedProduct=null; }
  function addToCart(id,size,color) {
    const p=getProduct(id);if(!p)return;
    if(p.status==='Hết hàng'){toast('Sản phẩm đã hết hàng');return;}
    const existing=cart.find(x=>x.id===id&&x.size===size&&x.color===color);
    if(existing)existing.qty+=1;else cart.push({id,size,color,qty:1});
    setCart(cart);toast('Đã thêm sản phẩm vào giỏ hàng');
  }

  function homePage() {
    // Chỉnh ảnh, chữ và dữ liệu mẫu của trang chủ trong public/js/config.js → home.
    const { hero, shelves, categories, departments, story, faqs } = CONFIG.home;

    return `<section class="hero" aria-labelledby="hero-title">
      <img class="hero-image" src="/assets/banners/${hero.image}" alt="${hero.alt}" fetchpriority="high">
      <div class="container hero-inner">
        <div class="hero-content">
          <p class="hero-kicker">${hero.label}</p>
          <h1 class="hero-title" id="hero-title">${hero.title} <span>${hero.accent}</span></h1>
          <p class="hero-lead">${hero.description}</p>
          <div class="hero-actions">
            <a class="button hero-link" href="${hero.url}">${hero.action} ${icon('arrow')}</a>
            <a class="hero-looks" href="/phoi-do.html">Xem cách phối đồ ${icon('arrow')}</a>
          </div>
        </div>
      </div>
    </section>
    <nav class="home-nav" aria-label="Danh mục mua sắm">
      <div class="container home-nav-inner">
        ${categories.map(category => `<a href="${category.url}">
          <img src="${asset(category.image)}" alt="" width="60" height="60">
          <span>${category.name}</span>${icon('arrow')}
        </a>`).join('')}
      </div>
    </nav>
    ${homeShelf('moi-len-ke', shelves.arrivals)}
    <section class="home-section home-departments" aria-labelledby="department-title">
      <div class="container">
        <div class="home-section-head" data-reveal>
          <h2 id="department-title">Mua theo danh mục</h2>
        </div>
        <div class="home-department-grid">
          ${departments.map(({ name, group, image, description, shortcuts }) => {
            const groupUrl = `/san-pham.html?nhom=${encodeURIComponent(group)}`;
            return `<article class="home-department" data-reveal>
              <img src="${asset(image)}" alt="" loading="lazy">
              <div class="home-department-copy">
                <h3>${name}</h3>
                <p>${description}</p>
                <div class="home-department-links">
                  ${shortcuts.map(label => `<a href="${groupUrl}&amp;q=${encodeURIComponent(label)}">${label}</a>`).join('')}
                </div>
                <a class="text-link" href="${groupUrl}">Xem tất cả ${icon('arrow')}</a>
              </div>
            </article>`;
          }).join('')}
        </div>
      </div>
    </section>
    ${homeShelf('mac-moi-ngay', shelves.essentials)}
    <section class="home-section home-studio" aria-labelledby="studio-title">
      <div class="container home-studio-inner" data-reveal>
        <div>
          <p class="home-studio-label">SADC Studio</p>
          <h2 id="studio-title">${story.title}</h2>
        </div>
        <div class="home-studio-copy">
          ${story.paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('')}
          <a class="text-link" href="/ve-chung-toi.html">Về SADC ${icon('arrow')}</a>
        </div>
      </div>
    </section>
    <section class="home-section home-faq" id="hoi-dap" aria-labelledby="faq-title">
      <div class="container home-faq-inner">
        <div data-reveal>
          <h2 id="faq-title">Bạn hỏi,<br>SADC trả lời.</h2>
          <a class="text-link" href="/lien-he.html">Liên hệ với SADC ${icon('arrow')}</a>
        </div>
        <div class="home-faq-list" data-reveal>
          ${faqs.map(({ question, answer }) => `<details>
            <summary>${question}<span aria-hidden="true"></span></summary>
            <p>${answer}</p>
          </details>`).join('')}
        </div>
      </div>
    </section>
    <div class="container home-support">
      <div class="trust-strip">
        <div class="trust-item">${icon('truck')}<div><strong>Giao hàng toàn quốc</strong><small>Đưa SADC đến bạn</small></div></div>
        <div class="trust-item">${icon('shield')}<div><strong>Thanh toán linh hoạt</strong><small>Thông tin rõ ràng</small></div></div>
        <div class="trust-item">${icon('refresh')}<div><strong>Đổi trả dễ dàng</strong><small>Chính sách sẽ cập nhật</small></div></div>
        <div class="trust-item">${icon('mail')}<div><strong>Hỗ trợ khách hàng</strong><small>Luôn lắng nghe bạn</small></div></div>
      </div>
    </div>`;
  }

  function homeShelf(id, shelf) {
    const products = shelf.productIds.map(getProduct).filter(Boolean);
    return `<section class="home-section home-shelf" aria-labelledby="${id}-title" data-home-shelf>
      <div class="container">
        <div class="home-section-head" data-reveal>
          <h2 id="${id}-title">${shelf.title}</h2>
          <div class="home-shelf-actions">
            <a class="text-link" href="${shelf.url}">${shelf.action} ${icon('arrow')}</a>
            <div class="home-shelf-controls" role="group" aria-label="Cuộn dãy ${shelf.title}">
              <button type="button" data-shelf-step="-1" aria-label="Sản phẩm trước" aria-controls="${id}" disabled>${icon('arrow')}</button>
              <button type="button" data-shelf-step="1" aria-label="Sản phẩm tiếp theo" aria-controls="${id}">${icon('arrow')}</button>
            </div>
          </div>
        </div>
        <div class="home-shelf-track" id="${id}" tabindex="0" role="group" aria-labelledby="${id}-title" data-reveal>
          ${products.map(productCard).join('')}
        </div>
      </div>
    </section>`;
  }

  function bindHomeShelves() {
    $$('[data-home-shelf]').forEach(shelf => {
      const track = $('.home-shelf-track', shelf);
      const previous = $('[data-shelf-step="-1"]', shelf);
      const next = $('[data-shelf-step="1"]', shelf);
      const updateButtons = () => {
        previous.disabled = track.scrollLeft <= 1;
        next.disabled = track.scrollWidth - track.clientWidth - track.scrollLeft <= 1;
      };
      [previous, next].forEach(button => {
        button.addEventListener('click', () => {
          const card = track.firstElementChild;
          if (!card) return;
          const gap = parseFloat(getComputedStyle(track).columnGap);
          const step = card.getBoundingClientRect().width + gap;
          track.scrollBy({ left: Number(button.dataset.shelfStep) * step });
        });
      });
      track.addEventListener('scroll', updateButtons, { passive: true });
      if ('ResizeObserver' in window) new ResizeObserver(updateButtons).observe(track);
      updateButtons();
    });
  }

  function bindRevealAnimations() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('section-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });

    $$('[data-reveal]').forEach(element => observer.observe(element));
  }

  function pageIntro(title, description) {
    return `<section class="page-hero" aria-labelledby="page-title">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Đường dẫn trang"><a href="/index.html">Trang chủ</a><span aria-hidden="true">/</span><span aria-current="page">${title}</span></nav>
        <h1 id="page-title">${title}</h1>
        <p>${description}</p>
      </div>
    </section>`;
  }

  function catalogPage(title, description, kind, filters) {
    const clothing = kind === 'product';
    const searchLabel = clothing ? 'Tìm sản phẩm' : 'Tìm phụ kiện';
    const gridId = clothing ? 'product-grid' : 'accessory-grid';
    return `${pageIntro(title, description)}
    <section class="inner-section" aria-label="${title}">
      <div class="container">
        <div class="catalog-toolbar">
          ${filters}
          <div class="toolbar-right">
            <input class="search-input" id="${kind}-search" type="search" placeholder="${searchLabel}…" aria-label="${searchLabel}">
            <select class="select-input" id="${kind}-sort" aria-label="Sắp xếp">
              <option value="newest">${clothing ? 'Mới nhất' : 'Nổi bật'}</option>
              <option value="price-asc">Giá thấp đến cao</option>
              <option value="price-desc">Giá cao đến thấp</option>
              ${clothing ? '<option value="name">Tên A–Z</option>' : ''}
            </select>
          </div>
        </div>
        <p class="result-count" id="${kind}-count" role="status"></p>
        <div class="product-grid" id="${gridId}"></div>
      </div>
    </section>`;
  }

  function productsPage() {
    const title = newArrivals ? 'Quần áo mới lên kệ' : 'Sản phẩm';
    const description = newArrivals
      ? '<a href="/san-pham.html">Xem tất cả sản phẩm</a>'
      : 'Khám phá đồ Nam, Nữ và Unisex của SADC, từ phom boxy đến những món dễ phối lớp.';
    const filters = `<div class="category-tabs" id="product-tabs" role="group" aria-label="Lọc theo danh mục">
      ${['Tất cả', 'Nam', 'Nữ', 'Unisex'].map(group => {
        const count = group === 'Tất cả' ? '' : ` (${clothingProducts.filter(p => p.category === group).length})`;
        return `<button type="button" class="tab-button" data-filter="${group}">${group}${count}</button>`;
      }).join('')}
    </div>`;
    return catalogPage(title, description, 'product', filters);
  }

  function accessoriesPage() {
    return catalogPage('Phụ kiện', 'Mũ, khăn và trang sức tối giản để hoàn thiện bộ đồ.', 'accessory', '');
  }

  function renderCartPage() {
    const lines = cart.map(item => ({ ...item, product: getProduct(item.id) })).filter(item => item.product);
    const subtotal = lines.reduce((sum, item) => sum + item.product.price * item.qty, 0);
    const rows = lines.length ? lines.map(item => `<div class="cart-line">
      <img src="${asset(item.product.image)}" alt="">
      <div>
        <h3>${item.product.name}</h3>
        <p>${item.color} · Size ${item.size}</p>
        <div class="qty-control">
          <button type="button" data-qty="minus" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}" aria-label="Giảm số lượng">−</button>
          <span>${item.qty}</span>
          <button type="button" data-qty="plus" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}" aria-label="Tăng số lượng">+</button>
        </div>
      </div>
      <div class="cart-line-side">
        <strong>${money(item.product.price * item.qty)}</strong>
        <button class="remove-btn" type="button" data-remove="${item.id}" data-size="${item.size}" data-color="${item.color}">Xóa</button>
      </div>
    </div>`).join('') : `<div class="empty-state">
      <div class="cart-empty-icon">${icon('bag')}</div>
      <h3>Giỏ hàng đang trống</h3>
      <a class="button" href="/san-pham.html">Khám phá sản phẩm ${icon('arrow')}</a>
    </div>`;
    const checkout = lines.length ? `<div class="checkout-form">
      <h3>Thông tin đặt hàng thử</h3>
      <form id="checkout-form">
        <div class="form-grid">
          <div class="form-field full"><label for="buyer-name">Họ và tên *</label><input class="form-input" id="buyer-name" name="name" autocomplete="name" required></div>
          <div class="form-field"><label for="buyer-phone">Điện thoại *</label><input class="form-input" id="buyer-phone" name="phone" inputmode="tel" autocomplete="tel" required></div>
          <div class="form-field"><label for="buyer-email">Email</label><input class="form-input" id="buyer-email" name="email" type="email" autocomplete="email"></div>
          <div class="form-field full"><label for="buyer-address">Địa chỉ nhận hàng *</label><textarea class="form-textarea" id="buyer-address" name="address" autocomplete="street-address" required></textarea></div>
        </div>
        <button class="button full" type="submit">Tạo đơn đặt thử ${icon('arrow')}</button>
      </form>
    </div>` : '';

    return `${pageIntro('Giỏ hàng', 'Kiểm tra sản phẩm, kích cỡ và số lượng trước khi tạo đơn thử.')}
    <section class="inner-section">
      <div class="container cart-layout">
        <div class="cart-list">${rows}</div>
        <aside class="summary-card" aria-labelledby="cart-summary">
          <h2 id="cart-summary">Tóm tắt đơn hàng</h2>
          <div class="summary-row"><span id="cart-subtotal-label">Tạm tính (${cartCount()} sản phẩm)</span><strong>${money(subtotal)}</strong></div>
          <div class="summary-row"><span>Phí vận chuyển</span><span>Chưa tính</span></div>
          <div class="summary-row total"><span>Tổng tạm tính</span><strong>${money(subtotal)}</strong></div>
          <p class="summary-note">Website đang ở chế độ thử nghiệm. Đơn mẫu chỉ được lưu trên trình duyệt này.</p>
          ${checkout}
        </aside>
      </div>
    </section>`;
  }

  function contactPage() {
    const details = [
      ['mail', 'Email', CONFIG.email],
      ['phone', 'Hotline', CONFIG.phone],
      ['pin', 'Địa chỉ', CONFIG.address]
    ];
    return `${pageIntro('Liên hệ', 'Bạn cần chọn size, muốn góp ý hoặc muốn hợp tác với SADC?')}
    <section class="inner-section">
      <div class="container contact-layout">
        <section class="contact-card contact-details" aria-labelledby="contact-details">
          <h2 id="contact-details">Kết nối với SADC</h2>
          <div class="contact-info">
            ${details.map(([type, label, value]) => `<div class="contact-info-item">
              <span class="info-icon" aria-hidden="true">${icon(type)}</span>
              <div><strong>${label}</strong><span>${value || 'Đang cập nhật'}</span></div>
            </div>`).join('')}
          </div>
          <a class="text-link" href="/index.html#hoi-dap">Xem câu hỏi thường gặp ${icon('arrow')}</a>
        </section>
        <section class="contact-card" aria-labelledby="contact-message-title">
          <h2 id="contact-message-title">Gửi lời nhắn</h2>
          <p>Biểu mẫu đang ở chế độ thử nghiệm và chưa gửi tin đến SADC.</p>
          <form id="contact-form">
            <div class="form-grid">
              <div class="form-field"><label for="contact-name">Họ và tên *</label><input class="form-input" id="contact-name" autocomplete="name" required></div>
              <div class="form-field"><label for="contact-email">Email *</label><input class="form-input" id="contact-email" type="email" autocomplete="email" required></div>
              <div class="form-field full"><label for="contact-topic">Chủ đề</label><select class="form-select" id="contact-topic"><option>Hỏi về sản phẩm</option><option>Hợp tác</option><option>Góp ý</option><option>Khác</option></select></div>
              <div class="form-field full"><label for="contact-message">Nội dung *</label><textarea class="form-textarea" id="contact-message" required></textarea></div>
            </div>
            <button class="button" type="submit">Thử gửi lời nhắn ${icon('arrow')}</button>
          </form>
          <div id="contact-result" role="status"></div>
        </section>
      </div>
    </section>`;
  }

  function aboutPage() {
    const { story } = CONFIG.home;
    return `${pageIntro('Về SADC', CONFIG.tagline)}
    <section class="inner-section">
      <div class="container about-intro">
        <div class="about-visual"><img src="/assets/banners/${story.image}" alt="${story.imageAlt}"></div>
        <div class="about-copy">
          <h2>${story.title}</h2>
          ${story.paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('')}
          <a class="text-link" href="/phoi-do.html">Khám phá cách phối đồ ${icon('arrow')}</a>
        </div>
      </div>
    </section>`;
  }

  function lookbookPage() {
    const { description, looks } = CONFIG.lookbook;
    return `${pageIntro('Phối đồ', description)}
    <section class="inner-section lookbook" aria-label="Các set đồ SADC">
      <div class="container look-grid">
        ${looks.map(look => `<article class="look-card" data-reveal>
          <div class="look-copy">
            <h2>${look.title}</h2>
            <p>${look.description}</p>
          </div>
          <div class="look-images">
            ${look.productIds.map(getProduct).filter(Boolean).map(product => `<button class="look-product" type="button" data-view-product="${product.id}">
              <img src="${asset(product.image)}" alt="" loading="lazy">
              <span class="look-product-name">${product.name} ${icon('arrow')}</span>
              <span class="look-price">${money(product.price)}</span>
            </button>`).join('')}
          </div>
          <div class="look-link"><a class="text-link" href="${look.url}">${look.action} ${icon('arrow')}</a></div>
        </article>`).join('')}
      </div>
    </section>`;
  }

  function bindCatalog() {
    if(document.body.dataset.page==='products'){
      const grid=$('#product-grid');
      const search = $('#product-search');
      search.value = searchText;
      const render=()=>{
        let list=clothingProducts.filter(p=>activeFilter==='Tất cả'||p.category===activeFilter);
        const q=searchText.trim().toLocaleLowerCase('vi');if(q)list=list.filter(p=>(p.name+' '+p.category+' '+p.type).toLocaleLowerCase('vi').includes(q));
        if(sortMode==='price-asc')list.sort((a,b)=>a.price-b.price);if(sortMode==='price-desc')list.sort((a,b)=>b.price-a.price);if(sortMode==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'vi'));
        $('#product-count').textContent=`${list.length} sản phẩm`;
        grid.innerHTML=list.length?list.map(productCard).join(''):`<div class="empty-state" style="grid-column:1/-1"><h3>Không tìm thấy sản phẩm</h3><p>Thử từ khóa khác nhé.</p></div>`;bindProductButtons(grid);
        $$('[data-filter]').forEach(button => {
          const selected = button.dataset.filter === activeFilter;
          button.classList.toggle('active', selected);
          button.setAttribute('aria-pressed', String(selected));
        });
      };
      $$('[data-filter]').forEach(button => button.addEventListener('click', () => {
        activeFilter = button.dataset.filter;
        const url = new URL(location.href);
        if (activeFilter === 'Tất cả') url.searchParams.delete('nhom');
        else url.searchParams.set('nhom', activeFilter);
        history.replaceState({}, '', url);
        updateNavigation();
        render();
      }));
      search.addEventListener('input',e=>{searchText=e.target.value;render();});$('#product-sort').addEventListener('change',e=>{sortMode=e.target.value;render();});render();
    }
    if(document.body.dataset.page==='accessories'){
      const render=()=>{let list=PRODUCTS.filter(p=>p.category==='Phụ kiện');const q=$('#accessory-search').value.toLocaleLowerCase('vi');if(q)list=list.filter(p=>(p.name+' '+p.type).toLocaleLowerCase('vi').includes(q));const s=$('#accessory-sort').value;if(s==='price-asc')list.sort((a,b)=>a.price-b.price);if(s==='price-desc')list.sort((a,b)=>b.price-a.price);$('#accessory-count').textContent=`${list.length} phụ kiện`;$('#accessory-grid').innerHTML=list.length?list.map(productCard).join(''):`<div class="empty-state" style="grid-column:1/-1">Không tìm thấy phụ kiện.</div>`;bindProductButtons($('#accessory-grid'));};$('#accessory-search').addEventListener('input',render);$('#accessory-sort').addEventListener('change',render);render();
    }
  }

  function bindCart() {
    $$('[data-qty]').forEach(btn=>btn.addEventListener('click',()=>{const item=cart.find(x=>x.id===btn.dataset.id&&x.size===btn.dataset.size&&x.color===btn.dataset.color);if(!item)return;if(btn.dataset.qty==='plus')item.qty+=1;else item.qty=Math.max(1,item.qty-1);setCart(cart);renderCurrentPage();}));
    $$('[data-remove]').forEach(btn=>btn.addEventListener('click',()=>{setCart(cart.filter(x=>!(x.id===btn.dataset.remove&&x.size===btn.dataset.size&&x.color===btn.dataset.color)));renderCurrentPage();}));
    $('#checkout-form')?.addEventListener('submit', event => {
      event.preventDefault();
      const items = cart.filter(item => getProduct(item.id));
      const order = {
        code: 'SADC-DEMO-' + Date.now().toString().slice(-6),
        createdAt: new Date().toISOString(),
        customer: Object.fromEntries(new FormData(event.target).entries()),
        items,
        total: items.reduce((sum, item) => sum + getProduct(item.id).price * item.qty, 0)
      };
      const historyOrders = read('sadc_demo_orders_v1', []);
      historyOrders.push(order);
      write('sadc_demo_orders_v1', historyOrders);
      setCart([]);
      $('.cart-list').innerHTML = `<div class="empty-state">
        <div class="cart-empty-icon">${icon('bag')}</div>
        <h3>Đã ghi nhận đơn đặt thử</h3>
        <p>Mã đơn ${order.code}</p>
        <a class="button" href="/san-pham.html">Tiếp tục mua sắm ${icon('arrow')}</a>
      </div>`;
      $('.checkout-form').hidden = true;
      $('#cart-subtotal-label').textContent = 'Tạm tính (0 sản phẩm)';
      $$('.summary-row strong').forEach(amount => { amount.textContent = money(0); });
    });
  }

  function bindContact() {
    $('#contact-form')?.addEventListener('submit', event => {
      event.preventDefault();
      $('#contact-result').innerHTML = '<p class="form-success">Đã hoàn tất thao tác thử. Lời nhắn chưa được gửi tới SADC.</p>';
      event.target.reset();
    });
  }

  function renderCurrentPage() {
    const page = document.body.dataset.page;
    const pages = { home: homePage, products: productsPage, accessories: accessoriesPage, cart: renderCartPage, contact: contactPage, about: aboutPage, lookbook: lookbookPage };
    $('#page-content').innerHTML = pages[page]();
    if (page === 'home') bindHomeShelves();
    if (page === 'home' || page === 'lookbook') bindRevealAnimations();
    bindProductButtons();bindCatalog();bindCart();bindContact();updateCartBadge();
  }

  header();footer();renderCurrentPage();
})();
