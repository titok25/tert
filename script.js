(function() {
  'use strict';

  function showToast(message) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(function() {
      toast.classList.remove('show');
    }, 2500);
  }

  function parsePriceFromText(text) {
    if (!text) return 0;
    var normalized = text.replace(/\./g, '').replace(',', '.');
    var match = normalized.match(/(\d+(\.\d+)?)/);
    return match ? Number(match[1]) : 0;
  }

  function formatBRL(value) {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function readCart() {
    try {
      var raw = localStorage.getItem('nikeCloneCart');
      if (!raw) return { items: [] };
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items)) return { items: [] };
      return parsed;
    } catch (e) {
      return { items: [] };
    }
  }

  function saveCart(cart) {
    localStorage.setItem('nikeCloneCart', JSON.stringify(cart));
  }

  function updateHeaderCartCount() {
    var cart = readCart();
    var total = (cart.items || []).reduce(function(s, it) { return s + (it.quantity || 1); }, 0);
    var el = document.getElementById('headerCartCount');
    if (el) {
      el.textContent = total;
      el.style.display = total > 0 ? 'inline-flex' : 'none';
    }
  }

  var addToCartBtn = document.getElementById('addToCart');
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', function() {
      var activeColor = document.querySelector('.color-btn.active');
      var activeSize = document.querySelector('.size-btn.active');
      var titleEl = document.getElementById('productTitle');
      var imageEl = document.getElementById('productImage');
      var pixPriceEl = document.querySelector('.pix-price');
      var title = titleEl ? titleEl.textContent.trim() : 'Camisa Brasil';
      var image = imageEl ? imageEl.getAttribute('src') : '';
      var color = activeColor ? (activeColor.dataset.colorName || '') : '';
      var size = activeSize ? activeSize.textContent.trim() : 'M';
      var price = parsePriceFromText(pixPriceEl ? pixPriceEl.textContent : '');
      var personalizeNameEl = document.getElementById('personalizeName');
      var personalizeNumberEl = document.getElementById('personalizeNumber');
      var nomePreenchido = personalizeNameEl ? personalizeNameEl.value.trim() : '';
      var numeroPreenchido = personalizeNumberEl ? personalizeNumberEl.value.trim() : '';
      var personalizacaoAtiva = personalizacaoSection && personalizacaoSection.classList.contains('open') && (nomePreenchido || numeroPreenchido);
      var personalizacaoPrice = 49.99;
      if (personalizacaoAtiva) {
        price += personalizacaoPrice;
      }
      var newItem = {
        id: 'camisa-brasil-2026',
        title: title,
        image: image,
        color: color,
        size: size,
        quantity: 1,
        price: price,
        priceLabel: formatBRL(price)
      };
      if (personalizacaoAtiva) {
        newItem.personalizacao = true;
        newItem.personalizacaoNome = nomePreenchido || '';
        newItem.personalizacaoNumero = numeroPreenchido || '';
      }
      var cart = readCart();
      var existing = (cart.items || []).find(function(it) {
        return it.title === newItem.title && it.color === newItem.color && it.size === newItem.size &&
          String(Boolean(it.personalizacao)) === String(Boolean(newItem.personalizacao)) &&
          (it.personalizacaoNome || '') === (newItem.personalizacaoNome || '') &&
          (it.personalizacaoNumero || '') === (newItem.personalizacaoNumero || '');
      });
      if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
      } else {
        cart.items = cart.items || [];
        cart.items.push(newItem);
      }
      saveCart(cart);
      window.location.href = 'carrinho.html';
    });
  }

  updateHeaderCartCount();

  document.getElementById('favBtn').addEventListener('click', function() {
    var btn = this;
    var pressed = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', !pressed);
    btn.innerHTML = (pressed ? '&#9825;' : '&#9829;') + ' Salvar como favoritos';
  });

  document.getElementById('copyLink').addEventListener('click', function() {
    navigator.clipboard.writeText(window.location.href).then(function() {
      showToast('Link copiado!');
    });
  });

  var personalizeBtn = document.getElementById('personalizeBtn');
  var personalizacaoSection = document.getElementById('personalizacaoSection');
  if (personalizeBtn && personalizacaoSection) {
    personalizeBtn.addEventListener('click', function() {
      personalizacaoSection.classList.toggle('open');
    });
  }

  var productUrl = window.location.href;
  document.getElementById('whatsappLink').href =
    'https://api.whatsapp.com/send?text=Olá! Olha só esse produto que eu encontrei: ' +
    encodeURIComponent(productUrl);

  var currentImages = [];
  var currentImageIndex = 0;

  function showImage(index) {
    var img = document.getElementById('productImage');
    var thumbsContainer = document.getElementById('productImageThumbs');
    var navBtn = document.getElementById('productImageNavBtn');
    if (img && currentImages[index]) {
      img.src = currentImages[index];
      currentImageIndex = index;
      if (thumbsContainer) {
        thumbsContainer.querySelectorAll('.product-thumb').forEach(function(t, i) {
          t.classList.toggle('active', i === index);
        });
      }
      if (navBtn) {
        navBtn.textContent = index === 0 ? 'Ver 2ª imagem' : 'Ver 1ª imagem';
      }
    }
  }

  function updateProductDisplay(btn) {
    var img = document.getElementById('productImage');
    var title = document.getElementById('productTitle');
    var thumbsContainer = document.getElementById('productImageThumbs');
    var navContainer = document.getElementById('productImageNav');
    currentImages = (btn.dataset.images || btn.dataset.image || '').split(',').filter(Boolean);
    currentImageIndex = 0;
    var imageUrl = currentImages[0] || '';
    if (img && imageUrl) {
      img.src = imageUrl;
      img.alt = btn.dataset.title || img.alt;
    }
    if (title && btn.dataset.title) {
      title.textContent = btn.dataset.title;
    }
    var colorEl = document.getElementById('productColor');
    if (colorEl && btn.dataset.colorName) {
      colorEl.textContent = btn.dataset.colorName;
    }
    var descEscudo = document.getElementById('descEscudo');
    if (descEscudo) {
      descEscudo.style.display = btn.dataset.showEscudo === 'true' ? '' : 'none';
    }
    if (navContainer) {
      navContainer.innerHTML = '';
      if (currentImages.length > 1) {
        var navBtn = document.createElement('button');
        navBtn.type = 'button';
        navBtn.className = 'product-image-nav-btn';
        navBtn.id = 'productImageNavBtn';
        navBtn.textContent = 'Ver 2ª imagem';
        navBtn.addEventListener('click', function() {
          var nextIndex = currentImageIndex === 0 ? 1 : 0;
          showImage(nextIndex);
        });
        navContainer.appendChild(navBtn);
      }
    }
    if (thumbsContainer) {
      thumbsContainer.innerHTML = '';
      if (currentImages.length > 1) {
        currentImages.forEach(function(src, i) {
          var thumb = document.createElement('button');
          thumb.type = 'button';
          thumb.className = 'product-thumb' + (i === 0 ? ' active' : '');
          thumb.innerHTML = '<img src="' + src + '" alt="">';
          thumb.addEventListener('click', function() {
            showImage(i);
          });
          thumbsContainer.appendChild(thumb);
        });
      }
    }
  }

  document.querySelectorAll('.color-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.color-btn').forEach(function(b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      this.classList.add('active');
      this.setAttribute('aria-pressed', 'true');
      updateProductDisplay(this);
    });
  });
  var activeColorBtn = document.querySelector('.color-btn.active');
  if (activeColorBtn) updateProductDisplay(activeColorBtn);

  (function countdown() {
    var timerEl = document.getElementById('countdownTimer');
    if (!timerEl) return;
    var totalSeconds = 5 * 60;
    var startTime = Date.now();
    function update() {
      var elapsed = Math.floor((Date.now() - startTime) / 1000);
      var remaining = Math.max(0, totalSeconds - elapsed);
      var mins = Math.floor(remaining / 60);
      var secs = remaining % 60;
      timerEl.textContent = (mins < 10 ? '0' : '') + mins + ':' + (secs < 10 ? '0' : '') + secs;
    }
    update();
    setInterval(update, 1000);
  })();

  var ctaGarantir = document.getElementById('ctaGarantir');
  if (ctaGarantir) {
    ctaGarantir.addEventListener('click', function(e) {
      e.preventDefault();
      var products = document.getElementById('products');
      if (products) products.scrollIntoView({ behavior: 'smooth' });
    });
  }

  document.querySelectorAll('.size-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.size-btn').forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');
    });
  });

  var sizeGuideModal = document.getElementById('sizeGuideModal');
  var sizeChartBtn = document.getElementById('sizeChartBtn');
  var sizeGuideClose = document.getElementById('sizeGuideClose');
  var sizeGuideOverlay = document.getElementById('sizeGuideOverlay');
  var sizeGuideCta = document.getElementById('sizeGuideCta');
  if (sizeChartBtn && sizeGuideModal) {
    sizeChartBtn.addEventListener('click', function() {
      sizeGuideModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && sizeGuideModal && sizeGuideModal.classList.contains('open')) {
      closeSizeGuide();
    }
  });
  function closeSizeGuide() {
    if (sizeGuideModal) {
      sizeGuideModal.classList.remove('open');
      document.body.style.overflow = '';
    }
  }
  if (sizeGuideClose) sizeGuideClose.addEventListener('click', closeSizeGuide);
  if (sizeGuideOverlay) sizeGuideOverlay.addEventListener('click', closeSizeGuide);
  if (sizeGuideCta) {
    sizeGuideCta.addEventListener('click', function(e) {
      e.preventDefault();
      closeSizeGuide();
      var products = document.getElementById('products');
      if (products) products.scrollIntoView({ behavior: 'smooth' });
    });
  }

  var descToggle = document.getElementById('descToggle');
  var descContent = document.getElementById('descContent');
  descToggle.addEventListener('click', function() {
    var isOpen = descContent.classList.toggle('open');
    descToggle.classList.toggle('open', isOpen);
    descToggle.setAttribute('aria-expanded', isOpen);
  });

  var moreDetails = document.getElementById('moreDetails');
  var meta = document.querySelector('.meta');
  moreDetails.addEventListener('click', function() {
    var extra = document.querySelector('.desc-inner .extra-details');
    if (extra) {
      extra.remove();
      moreDetails.textContent = 'Ver mais detalhes do produto';
    } else {
      var div = document.createElement('div');
      div.className = 'extra-details';
      div.innerHTML = '<h4>Mais detalhes</h4><p>Material premium, costuras reforçadas.</p>';
      meta.parentNode.insertBefore(div, meta);
      moreDetails.textContent = 'Ver menos';
    }
  });

  var viewAllBtn = document.getElementById('viewAllReviews');
  var hiddenReviews = document.querySelectorAll('.review-card.hidden');
  viewAllBtn.addEventListener('click', function() {
    var allVisible = hiddenReviews[0] && !hiddenReviews[0].classList.contains('visible');
    hiddenReviews.forEach(function(card) {
      card.classList.toggle('visible', allVisible);
      card.classList.toggle('hidden', !allVisible);
    });
    viewAllBtn.textContent = allVisible ? 'Ver menos' : 'Ver todas as avaliações';
  });

  document.getElementById('scrollReviews').addEventListener('click', function() {
    document.getElementById('reviews').scrollIntoView({ behavior: 'smooth' });
  });

  var bannerItems = document.querySelectorAll('.mini-banner__item');
  var bannerPrev = document.getElementById('bannerPrev');
  var bannerNext = document.getElementById('bannerNext');
  var currentBanner = 0;

  function showBanner(index) {
    currentBanner = (index + bannerItems.length) % bannerItems.length;
    bannerItems.forEach(function(item, i) {
      item.classList.toggle('active', i === currentBanner);
    });
  }

  if (bannerPrev) bannerPrev.addEventListener('click', function() { showBanner(currentBanner - 1); });
  if (bannerNext) bannerNext.addEventListener('click', function() { showBanner(currentBanner + 1); });
})();
