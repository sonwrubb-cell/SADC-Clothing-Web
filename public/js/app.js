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
  let activeFilter = new URLSearchParams(location.search).get('nhom') || 'Tất cả';
  let searchText = '';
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
      ['index.html','Trang chủ','home'],['san-pham.html','Sản phẩm','products'],['phu-kien.html','Phụ kiện','accessories'],['ve-chung-toi.html','Về chúng tôi','about'],['lien-he.html','Liên hệ','contact']
    ];
    const nav = links.map(([href,label,key])=>`<a class="${current===key?'active':''}" href="/${href}">${label}</a>`).join('');
    $('#site-header').innerHTML = `
      <div class="announcement">${CONFIG.announcement || 'TỰ TIN VỚI CHẤT RIÊNG · SADC CLOTHING'}</div>
      <header class="site-header"><div class="header-inner">
        <a class="brand" href="/index.html" aria-label="SADC trang chủ"><img class="brand-mark" src="/assets/brand/sadc-mark.svg" alt=""><span><span class="brand-word">SADC</span><small class="brand-sub">CLOTHING / STUDIO</small></span></a>
        <nav class="main-nav" aria-label="Điều hướng chính">${nav}</nav>
        <div class="header-actions">
          <a class="icon-btn" href="/san-pham.html" aria-label="Tìm sản phẩm">${icon('search')}</a>
          <a class="icon-btn" href="/gio-hang.html" aria-label="Giỏ hàng">${icon('bag')}<span class="cart-count" id="cart-count">${cartCount()}</span></a>
          <button class="icon-btn menu-toggle" id="menu-toggle" aria-label="Mở menu" aria-expanded="false">${icon('menu')}</button>
        </div>
      </div><nav class="mobile-nav" id="mobile-nav" aria-label="Menu điện thoại">${nav}<a href="/gio-hang.html">Giỏ hàng (${cartCount()})</a></nav></header>`;
    const toggle = $('#menu-toggle');
    toggle?.addEventListener('click',()=>{const navEl=$('#mobile-nav');const open=navEl.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.innerHTML=icon(open?'close':'menu');});
  }

  function footer() {
    $('#site-footer').innerHTML = `<footer class="footer"><div class="container"><div class="footer-grid">
      <div class="footer-brand"><a class="brand" href="/index.html"><img class="brand-mark" src="/assets/brand/sadc-mark.svg" alt=""><span><span class="brand-word">SADC</span><small class="brand-sub" style="color:#999">CLOTHING / STUDIO</small></span></a><p>Thời trang cho nhịp sống mỗi ngày. Đơn giản trong thiết kế, tự do trong cách bạn thể hiện.</p></div>
      <div><h4>Khám phá</h4><div class="footer-links"><a href="/san-pham.html">Tất cả sản phẩm</a><a href="/san-pham.html?nhom=Nam">Nam</a><a href="/san-pham.html?nhom=Nữ">Nữ</a><a href="/san-pham.html?nhom=Unisex">Unisex</a><a href="/phu-kien.html">Phụ kiện</a></div></div>
      <div><h4>Thông tin</h4><div class="footer-links"><a href="/ve-chung-toi.html">Về SADC</a><a href="/lien-he.html">Liên hệ</a><a href="/gio-hang.html">Giỏ hàng</a><span>Chính sách sẽ được cập nhật</span></div></div>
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
    const featured=['u01','m03','w04','u02','m04'].map(getProduct).filter(Boolean);
    return `<section class="hero"><div class="container"><div class="hero-grid">
      <div class="hero-copy"><div><div class="eyebrow">SADC CLOTHING · VIỆT NAM</div><h1>MẶC CHẤT <span>RIÊNG.</span></h1><p class="hero-lead">Tối giản trong thiết kế. Tự do trong cách thể hiện. Những món đồ dành cho nhịp sống luôn chuyển động của bạn.</p><div class="hero-actions"><a class="button light" href="/san-pham.html">Khám phá sản phẩm ${icon('arrow')}</a><a class="button outline" style="color:#fff;border-color:#666" href="/ve-chung-toi.html">Về SADC</a></div></div><div class="eyebrow">S / A / D / C &nbsp; · &nbsp; EVERYDAY UNIFORM</div></div>
      <div class="hero-visual"><img src="${asset('unisex-hoodie.webp')}" alt="Hoodie SADC tông xám"><div class="hero-stamp">NEW<br>SEASON<br>2026</div><div class="hero-visual-label"><strong>Đơn giản. Hiện đại. Dễ ứng dụng.</strong><span>Bộ sưu tập mới · SADC Studio</span></div></div>
    </div></div></section>
    <div class="container"><div class="trust-strip"><div class="trust-item">${icon('truck')}<div><strong>Giao hàng toàn quốc</strong><small>Đưa SADC đến bạn</small></div></div><div class="trust-item">${icon('shield')}<div><strong>Thanh toán linh hoạt</strong><small>Thông tin rõ ràng</small></div></div><div class="trust-item">${icon('refresh')}<div><strong>Đổi trả dễ dàng</strong><small>Chính sách sẽ cập nhật</small></div></div><div class="trust-item">${icon('mail')}<div><strong>Hỗ trợ khách hàng</strong><small>Luôn lắng nghe bạn</small></div></div></div></div>
    <section class="section"><div class="container"><div class="section-head"><div><div class="eyebrow">CHỌN PHONG CÁCH CỦA BẠN</div><h2>Một chất riêng.<br>Ba cách thể hiện.</h2><p>Khám phá những lựa chọn dành cho bạn.</p></div><a class="text-link" href="/san-pham.html">XEM TẤT CẢ SẢN PHẨM →</a></div><div class="category-grid">
      ${[['Nam','nam-ao-khoac-track.webp','Tối giản, năng động','Nam'],['Nữ','nu-sweatshirt.webp','Tự tin theo cách riêng','Nữ'],['Unisex','unisex-ao-thun-oversize.webp','Không giới hạn phong cách','Unisex']].map(([name,img,sub,cat])=>`<a class="category-card" href="/san-pham.html?nhom=${encodeURIComponent(cat)}"><img src="${asset(img)}" alt="Thời trang ${name}" loading="lazy"><div class="category-card-content"><div><h3>${name}</h3><p>${sub}</p></div><span class="circle-arrow">↗</span></div></a>`).join('')}
    </div></div></section>
    <section class="section" style="padding-top:0"><div class="container"><div class="section-head"><div><div class="eyebrow">LỰA CHỌN NỔI BẬT</div><h2>Những món đáng thử.</h2><p>20 sản phẩm mẫu để bạn khám phá SADC.</p></div><a class="text-link" href="/san-pham.html">MUA SẮM NGAY →</a></div><div class="product-grid">${featured.map(productCard).join('')}</div></div></section>
    <section class="section"><div class="container"><div class="about-intro"><div class="about-visual"><span>SADC</span><small>LESS NOISE · MORE STYLE</small></div><div class="about-copy"><div class="eyebrow">SADC STUDIO</div><h2>Không cần giống ai.<br>Chỉ cần là bạn.</h2><p>SADC hướng đến những thiết kế tối giản, dễ ứng dụng và đủ linh hoạt để đồng hành cùng nhiều phiên bản của chính bạn.</p><a class="button" href="/ve-chung-toi.html">Tìm hiểu thêm ${icon('arrow')}</a></div></div></div></section>`;
  }

  function productsPage() {
    const group = PRODUCTS.filter(p=>p.category!=='Phụ kiện');
    return `<section class="page-hero"><div class="container"><div class="breadcrumbs"><a href="/index.html">Trang chủ</a> / Sản phẩm</div><h1>Sản phẩm</h1><p>Khám phá bộ sưu tập Nam, Nữ và Unisex — những thiết kế dễ phối, dễ mặc, dành cho mỗi ngày.</p></div></section><section class="section" style="padding-top:0"><div class="container"><div class="catalog-toolbar"><div class="category-tabs" id="product-tabs">${['Tất cả','Nam','Nữ','Unisex'].map(x=>`<button class="tab-button ${activeFilter===x?'active':''}" data-filter="${x}">${x}${x!=='Tất cả'?` (${group.filter(p=>p.category===x).length})`:''}</button>`).join('')}</div><div class="toolbar-right"><input class="search-input" id="product-search" placeholder="Tìm sản phẩm..." aria-label="Tìm sản phẩm"><select class="select-input" id="product-sort" aria-label="Sắp xếp"><option value="newest">Mới nhất</option><option value="price-asc">Giá thấp đến cao</option><option value="price-desc">Giá cao đến thấp</option><option value="name">Tên A–Z</option></select></div></div><p class="result-count" id="product-count"></p><div class="product-grid" id="product-grid"></div></div></section>`;
  }

  function accessoriesPage() {
    const acc=PRODUCTS.filter(p=>p.category==='Phụ kiện');
    return `<section class="page-hero"><div class="container"><div class="breadcrumbs"><a href="/index.html">Trang chủ</a> / Phụ kiện</div><h1>Phụ kiện</h1><p>Điểm nhấn nhỏ, hoàn thiện phong cách của bạn. Những món phụ kiện tối giản từ SADC.</p></div></section><section class="section" style="padding-top:0"><div class="container"><div class="catalog-toolbar"><div class="eyebrow">5 MÓN PHỤ KIỆN · SADC ACCESSORIES</div><div class="toolbar-right"><input class="search-input" id="accessory-search" placeholder="Tìm phụ kiện..." aria-label="Tìm phụ kiện"><select class="select-input" id="accessory-sort"><option value="newest">Nổi bật</option><option value="price-asc">Giá thấp đến cao</option><option value="price-desc">Giá cao đến thấp</option></select></div></div><p class="result-count" id="accessory-count"></p><div class="product-grid" id="accessory-grid">${acc.map(productCard).join('')}</div></div></section>`;
  }

  function renderCartPage() {
    const lines=cart.map(item=>({...item,product:getProduct(item.id)})).filter(x=>x.product);
    const subtotal=lines.reduce((sum,x)=>sum+x.product.price*x.qty,0);
    const rows=lines.length?lines.map(x=>`<div class="cart-line"><img src="${asset(x.product.image)}" alt="${x.product.name}"><div><h3>${x.product.name}</h3><p>${x.color} · Size ${x.size}</p><div class="qty-control"><button data-qty="minus" data-id="${x.id}" data-size="${x.size}" data-color="${x.color}" aria-label="Giảm">−</button><span>${x.qty}</span><button data-qty="plus" data-id="${x.id}" data-size="${x.size}" data-color="${x.color}" aria-label="Tăng">+</button></div></div><div class="cart-line-side"><strong>${money(x.product.price*x.qty)}</strong><button class="remove-btn" data-remove="${x.id}" data-size="${x.size}" data-color="${x.color}">Xóa</button></div></div>`).join(''):`<div class="empty-state"><div class="cart-empty-icon">${icon('bag')}</div><h3>Giỏ hàng đang trống</h3><p>Hãy chọn một vài món đồ bạn yêu thích nhé.</p><a class="button" href="/san-pham.html">Khám phá sản phẩm</a></div>`;
    return `<section class="page-hero"><div class="container"><div class="breadcrumbs"><a href="/index.html">Trang chủ</a> / Giỏ hàng</div><h1>Giỏ hàng</h1><p>Kiểm tra lại những món đồ bạn đã chọn.</p></div></section><section class="section" style="padding-top:0"><div class="container"><div class="cart-layout"><div class="cart-list">${rows}</div><aside class="summary-card"><h2>Tóm tắt đơn hàng</h2><div class="summary-row"><span>Tạm tính (${cartCount()} sản phẩm)</span><strong>${money(subtotal)}</strong></div><div class="summary-row"><span>Phí vận chuyển</span><span>Chưa tính</span></div><div class="summary-row total"><span>Tổng tạm tính</span><strong>${money(subtotal)}</strong></div><p class="summary-note">Đây là bản xem thử giao diện. Đặt hàng, thanh toán và phí vận chuyển sẽ được kết nối sau.</p>${lines.length?`<div class="checkout-form"><h3>Thông tin đặt hàng thử</h3><form id="checkout-form"><div class="form-grid"><div class="form-field full"><label for="buyer-name">Họ và tên *</label><input class="form-input" id="buyer-name" name="name" required placeholder="Tên người nhận"></div><div class="form-field"><label for="buyer-phone">Số điện thoại *</label><input class="form-input" id="buyer-phone" name="phone" required inputmode="tel" placeholder="09xx xxx xxx"></div><div class="form-field"><label for="buyer-email">Email</label><input class="form-input" id="buyer-email" name="email" type="email" placeholder="email@example.com"></div><div class="form-field full"><label for="buyer-address">Địa chỉ nhận hàng *</label><textarea class="form-textarea" id="buyer-address" name="address" required placeholder="Số nhà, đường, phường/xã, tỉnh/thành"></textarea></div></div><button class="button full" type="submit" style="margin-top:15px">Tạo đơn đặt thử ${icon('arrow')}</button></form><div id="checkout-result"></div></div>`:''}</aside></div></div></section>`;
  }

  function contactPage() {
    const hasInfo=CONFIG.email||CONFIG.phone||CONFIG.address;
    return `<section class="page-hero"><div class="container"><div class="breadcrumbs"><a href="/index.html">Trang chủ</a> / Liên hệ</div><h1>Liên hệ với SADC.</h1><p>Bạn có câu hỏi, góp ý hoặc muốn hợp tác? Gửi lời nhắn cho chúng mình.</p></div></section><section class="section" style="padding-top:0"><div class="container"><div class="contact-layout"><div class="contact-card"><div class="eyebrow">CHÚNG MÌNH Ở ĐÂY</div><h2>Kết nối với SADC</h2><p>Thông tin liên hệ chính thức sẽ được cập nhật sau khi thương hiệu hoàn thiện các kênh hỗ trợ.</p><div class="contact-info">${hasInfo?`${CONFIG.email?`<div class="contact-info-item"><span class="info-icon">${icon('mail')}</span><div><strong>Email</strong><span>${CONFIG.email}</span></div></div>`:''}${CONFIG.phone?`<div class="contact-info-item"><span class="info-icon">${icon('phone')}</span><div><strong>Điện thoại</strong><span>${CONFIG.phone}</span></div></div>`:''}${CONFIG.address?`<div class="contact-info-item"><span class="info-icon">${icon('pin')}</span><div><strong>Địa chỉ</strong><span>${CONFIG.address}</span></div></div>`:''}`:`<div class="contact-info-item"><span class="info-icon">${icon('mail')}</span><div><strong>Email</strong><span>Thông tin sẽ được cập nhật</span></div></div><div class="contact-info-item"><span class="info-icon">${icon('phone')}</span><div><strong>Hotline</strong><span>Thông tin sẽ được cập nhật</span></div></div><div class="contact-info-item"><span class="info-icon">${icon('pin')}</span><div><strong>Địa chỉ</strong><span>Thông tin sẽ được cập nhật</span></div></div>`}</div><div class="eyebrow">SADC CLOTHING · VIỆT NAM</div></div><div class="contact-card"><div class="eyebrow">GỬI LỜI NHẮN</div><h2>Chúng mình lắng nghe bạn.</h2><form id="contact-form"><div class="form-grid"><div class="form-field full"><label for="contact-name">Họ và tên *</label><input class="form-input" id="contact-name" required placeholder="Tên của bạn"></div><div class="form-field full"><label for="contact-email">Email *</label><input class="form-input" id="contact-email" required type="email" placeholder="email@example.com"></div><div class="form-field full"><label for="contact-topic">Chủ đề</label><select class="form-select" id="contact-topic"><option>Hỏi về sản phẩm</option><option>Hợp tác</option><option>Góp ý</option><option>Khác</option></select></div><div class="form-field full"><label for="contact-message">Nội dung *</label><textarea class="form-textarea" id="contact-message" required placeholder="Bạn muốn nhắn với SADC điều gì?"></textarea></div></div><button class="button" type="submit" style="margin-top:15px">Gửi lời nhắn ${icon('arrow')}</button></form><div id="contact-result"></div></div></div></div></section>`;
  }

  function aboutPage() {
    return `<section class="page-hero"><div class="container"><div class="breadcrumbs"><a href="/index.html">Trang chủ</a> / Về chúng tôi</div><h1>Về SADC.</h1><p>Đây là không gian để giới thiệu thương hiệu và những điều SADC theo đuổi.</p></div></section><section class="section" style="padding-top:0"><div class="container"><div class="about-intro"><div class="about-visual"><span>SADC</span><small>FOUR INITIALS · ONE IDENTITY</small></div><div class="about-copy"><div class="eyebrow">CÂU CHUYỆN THƯƠNG HIỆU</div><h2>Câu chuyện SADC</h2><p>Nội dung câu chuyện thương hiệu sẽ được bạn bổ sung tại đây.</p></div></div><div class="about-blank"><p>Phần nội dung giới thiệu chi tiết đang để trống để bạn tự chỉnh sửa sau.</p></div></div></section>`;
  }

  function bindCatalog() {
    if(document.body.dataset.page==='products'){
      const grid=$('#product-grid');
      const render=()=>{
        let list=PRODUCTS.filter(p=>p.category!=='Phụ kiện'&&(activeFilter==='Tất cả'||p.category===activeFilter));
        const q=searchText.toLocaleLowerCase('vi');if(q)list=list.filter(p=>(p.name+' '+p.category+' '+p.type).toLocaleLowerCase('vi').includes(q));
        if(sortMode==='price-asc')list.sort((a,b)=>a.price-b.price);if(sortMode==='price-desc')list.sort((a,b)=>b.price-a.price);if(sortMode==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'vi'));
        $('#product-count').textContent=`${list.length} sản phẩm`;
        grid.innerHTML=list.length?list.map(productCard).join(''):`<div class="empty-state" style="grid-column:1/-1"><h3>Không tìm thấy sản phẩm</h3><p>Thử từ khóa khác nhé.</p></div>`;bindProductButtons(grid);
        $$('[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter===activeFilter));
      };
      $$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.filter;const url=new URL(location.href);if(activeFilter==='Tất cả')url.searchParams.delete('nhom');else url.searchParams.set('nhom',activeFilter);history.replaceState({},'',url);render();}));
      $('#product-search').addEventListener('input',e=>{searchText=e.target.value;render();});$('#product-sort').addEventListener('change',e=>{sortMode=e.target.value;render();});render();
    }
    if(document.body.dataset.page==='accessories'){
      const render=()=>{let list=PRODUCTS.filter(p=>p.category==='Phụ kiện');const q=$('#accessory-search').value.toLocaleLowerCase('vi');if(q)list=list.filter(p=>(p.name+' '+p.type).toLocaleLowerCase('vi').includes(q));const s=$('#accessory-sort').value;if(s==='price-asc')list.sort((a,b)=>a.price-b.price);if(s==='price-desc')list.sort((a,b)=>b.price-a.price);$('#accessory-count').textContent=`${list.length} phụ kiện`;$('#accessory-grid').innerHTML=list.length?list.map(productCard).join(''):`<div class="empty-state" style="grid-column:1/-1">Không tìm thấy phụ kiện.</div>`;bindProductButtons($('#accessory-grid'));};$('#accessory-search').addEventListener('input',render);$('#accessory-sort').addEventListener('change',render);render();
    }
  }

  function bindCart() {
    $$('[data-qty]').forEach(btn=>btn.addEventListener('click',()=>{const item=cart.find(x=>x.id===btn.dataset.id&&x.size===btn.dataset.size&&x.color===btn.dataset.color);if(!item)return;if(btn.dataset.qty==='plus')item.qty+=1;else item.qty=Math.max(1,item.qty-1);setCart(cart);renderCurrentPage();}));
    $$('[data-remove]').forEach(btn=>btn.addEventListener('click',()=>{setCart(cart.filter(x=>!(x.id===btn.dataset.remove&&x.size===btn.dataset.size&&x.color===btn.dataset.color)));renderCurrentPage();}));
    $('#checkout-form')?.addEventListener('submit',e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());const order={code:'SADC-DEMO-'+Date.now().toString().slice(-6),createdAt:new Date().toISOString(),customer:data,items:cart,total:cart.reduce((s,x)=>s+getProduct(x.id).price*x.qty,0)};const historyOrders=read('sadc_demo_orders_v1',[]);historyOrders.push(order);write('sadc_demo_orders_v1',historyOrders);setCart([]);$('.cart-list').innerHTML=`<div class="empty-state"><div class="cart-empty-icon">${icon('bag')}</div><h3>Đã ghi nhận đơn đặt thử</h3><p>Mã đơn ${order.code}</p><a class="button" href="/san-pham.html">Tiếp tục mua sắm</a></div>`;$('.summary-card .checkout-form').style.display='none';$('.summary-row').forEach(row=>{if(row.classList.contains('total'))row.innerHTML='<span>Tổng tạm tính</span><strong>0₫</strong>';});$('.summary-row:not(.total) strong')?.replaceChildren(document.createTextNode('0₫'));$('.summary-note').textContent='Đơn đặt thử chỉ được lưu trong trình duyệt này, chưa gửi đến cửa hàng. Chức năng nhận đơn thật sẽ được kết nối ở bước tiếp theo.';});
  }

  function bindContact() {
    $('#contact-form')?.addEventListener('submit',e=>{e.preventDefault();$('#contact-result').innerHTML='<div class="form-success">Cảm ơn bạn đã gửi lời nhắn. Đây là bản giao diện thử nghiệm; biểu mẫu chưa kết nối hệ thống gửi tin.</div>';e.target.reset();});
  }

  function renderCurrentPage() {
    const page=document.body.dataset.page;let html='';
    if(page==='home')html=homePage();else if(page==='products')html=productsPage();else if(page==='accessories')html=accessoriesPage();else if(page==='cart')html=renderCartPage();else if(page==='contact')html=contactPage();else if(page==='about')html=aboutPage();
    $('#page-content').innerHTML=html;
    bindProductButtons();bindCatalog();bindCart();bindContact();updateCartBadge();
  }

  header();footer();renderCurrentPage();
})();
