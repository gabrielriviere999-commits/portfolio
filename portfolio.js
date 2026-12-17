var lastScroll = 0;
window.addEventListener("scroll", function () {
    var navbar = document.querySelector(".navbar");
    var current = window.scrollY;
    if (current > lastScroll && current > 50) {
        navbar.classList.add("hide");
    } else {
        navbar.classList.remove("hide");
    }
    lastScroll = current;
});
var supportsTransform = 'transform' in document.body.style;
if (!supportsTransform) {
    document.documentElement.classList.add('no-transform');
}
var slideIndex = {
  "infrastructure": 0,
  "haproxy": 0,
  "glpi": 0,
  "stage-bts2": 0,
  "linux": 0
};
function plusSlides(n, group) {
  slideIndex[group] = slideIndex[group] + n;
  showSlides(slideIndex[group], group);
}
function currentSlide(n, group) {
  slideIndex[group] = n;
  showSlides(slideIndex[group], group);
}
function scrollThumbnailIntoView(index, group) {
    var row = document.querySelector('.thumbnail-row[data-group="' + group + '"]');
    if (!row) return;
    var thumbs = row.getElementsByClassName("thumbnail");
    var t = thumbs[index - 1];
    if (!t) return;
    var left = t.offsetLeft;
    var width = t.offsetWidth;
    var visible = row.clientWidth;
    var current = row.scrollLeft;
    if (left < current) {
        row.scrollLeft = left - 10;
    } else if (left + width > current + visible) {
        row.scrollLeft = (left + width) - visible + 10;
    }
}
function showSlides(n, group) {
    var slides = document.querySelectorAll('.slide[data-group="' + group + '"]');
    var thumbs = document.querySelectorAll('.thumbnail[data-group="' + group + '"]');
    var total = slides.length;
    var i;
    if (total === 0) return;
    if (n > total) slideIndex[group] = 1;
    if (n < 1) slideIndex[group] = total;
    // masquer tous les slides
    for (i = 0; i < total; i++) {
        slides[i].style.display = "none";
    }
    // Désactiver toutes les miniatures
    for (i = 0; i < thumbs.length; i++) {
        thumbs[i].className = thumbs[i].className.replace(" active", "");
    }
    var current = slides[slideIndex[group] - 1];
    current.style.display = "block";
    // Lazy-load image
    var img = current.querySelector("img[data-src]");
    if (img && !img.src) {
        img.src = img.getAttribute("data-src");
    }
    // Activer la miniature
    if (thumbs[slideIndex[group] - 1]) {
        thumbs[slideIndex[group] - 1].className += " active";
    }
    // mettre à jour le compteur
    var counter = document.getElementById("counter-" + group);
    if (counter) {
        counter.textContent = slideIndex[group] + " / " + total;
    }
    // Synchroniser le select
    var select = document.querySelector('.slide-select[data-group="' + group + '"]');
    if (select && slideIndex[group] > 0) {
        select.value = slideIndex[group];
    }
    scrollThumbnailIntoView(slideIndex[group], group);
    // Création dynamique
    var url = current.getAttribute("data-src");
    if (url && !current.dataset.loaded) {
        if (/\.(txt)$/i.test(url)) {
            // Fichier texte → XHR
            loadIntoDiv(current, url);
        } else if (/\.(html|htm)$/i.test(url)) {
            // HTML → iframe
            var iframe = document.createElement("iframe");
            iframe.src = url;
            iframe.style.width = "100%";
            iframe.style.height = "100%";
            iframe.style.border = "none";
            current.appendChild(iframe);
        } else if (/\.(jpg|jpeg|png|gif|webp)$/i.test(url)) {
            // Image → <img>
            var img = document.createElement("img");
            img.src = url;
            img.style.maxWidth = "100%";
            img.style.maxHeight = "100%";
            current.appendChild(img);
        } else if (/\.(mp4|webm|ogg)$/i.test(url)) {
            // Vidéo → <video>
            var video = document.createElement("video");
            video.src = url;
            video.controls = true;
            video.style.maxWidth = "100%";
            video.style.maxHeight = "100%";
            current.appendChild(video);
        } else if (/\.pdf$/i.test(url)) {
            // PDF → iframe
            var iframe = document.createElement("iframe");
            iframe.src = url;
            iframe.style.width = "100%";
            iframe.style.height = "100%";
            iframe.style.border = "none";
            current.appendChild(iframe);
        }
        current.dataset.loaded = "1";
    }
}
function loadIntoDiv(div, url) {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", url, true);
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            // Cas 1 : XHR OK (HTTP)
            if (xhr.status === 200) {
                div.textContent = xhr.responseText;
                return;
            }
            // Cas 2 : XHR KO → fallback iframe
            // (file://, CORS, vieux navigateurs...)
            var iframe = document.createElement("iframe");
            iframe.src = url;
            iframe.style.width = "100%";
            iframe.style.height = "100%";
            iframe.style.border = "none";
            div.appendChild(iframe);
        }
    };
    xhr.send(null);
}
function openFullscreen(group) {
    var index = slideIndex[group] || 1;
    var slides = document.querySelectorAll('.slide[data-group="' + group + '"]');
    if (slides.length === 0) return;
    var activeSlide = slides[index - 1];
    if (!activeSlide) return;
    // fichier texte / HTML / TXT
    var url = activeSlide.getAttribute("data-src");
    if (url) {
        window.open(url, "_blank");
        return;
    }
    // image
    var img = activeSlide.querySelector("img");
    if (img && img.src) {
        window.open(img.src, "_blank");
        return;
    }
    // vidéo
    var video = activeSlide.querySelector("video");
    if (video && video.src) {
        window.open(video.src, "_blank");
        return;
    }
}
function downloadSlide(group) {
    var index = slideIndex[group] || 1;
    var slides = document.querySelectorAll('.slide[data-group="' + group + '"]');
    if (slides.length === 0) return;
    var activeSlide = slides[index - 1];
    if (!activeSlide) return;
    var url = activeSlide.getAttribute("data-src");
    // image
    var img = activeSlide.querySelector("img");
    if (!url && img) url = img.src;
    // vidéo
    var video = activeSlide.querySelector("video");
    if (!url && video) url = video.src;
    if (!url) {
        return;
    }
    var a = document.createElement("a");
    a.href = url;
    a.download = url.split('/').pop();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}
function initAllSelects() {
    var selects = document.querySelectorAll(".slide-select");
    for (var s = 0; s < selects.length; s++) {
        (function (select) {
            var group = select.getAttribute("data-group");
            var slides = document.querySelectorAll('.slide[data-group="' + group + '"]');
            for (var i = 0; i < slides.length; i++) {
                var file = slides[i].getAttribute("data-src");
                // image
                var img = slides[i].querySelector("img[data-src]");
                if (!file && img) file = img.getAttribute("data-src");
                // vidéo
                var video = slides[i].querySelector("video[data-src]");
                if (!file && video) file = video.getAttribute("data-src");
                var opt = document.createElement("option");
                opt.value = i + 1;
                if (file) {
                    opt.text = file.split("/").pop();
                } else {
                    opt.text = "Slide " + (i + 1);
                }
                select.appendChild(opt);
            }
            select.onchange = function () {
                if (this.value !== "") {
                    currentSlide(parseInt(this.value, 10), group);
                }
            };
        })(selects[s]);
    }
}
initAllSelects();
var popupOrigin = null;
var popupMouseDownInside = false;
function openPopupMenu(container) {
    setTimeout(function(){
        if (document.querySelector('.popup-overlay')) return;
        popupOrigin = container;
        var d = document.createElement('div');
        d.className = "popup-overlay";
        d.addEventListener("mousedown", function(e){
            popupMouseDownInside = (e.target !== d);
        }, true);
        d.addEventListener("click", function(e){
            if (window._blockNextClick && e.pointerType === "mouse") {
                e.stopPropagation();
                e.preventDefault();
                window._blockNextClick = false;
                return;
            }
            if (e.target === d && !popupMouseDownInside) {
                closePopup();
            }
            popupMouseDownInside = false;
        }, true);
        var p = document.createElement('div');
        p.className = "popup-window-menu";
        p.setAttribute("tabindex", "-1");
        var t = document.createElement('div');
        t.className = "popup-content-menu";
        // Restaurer scroll
        var scrollElement = p; 
        setTimeout(function () {
            scrollElement.scrollTop = container._popupScrollTop || 0;
        }, 0);
        while (container.firstChild) {
            t.appendChild(container.firstChild);
        }
        p.appendChild(t);
        d.appendChild(p);
        document.body.appendChild(d);
        p.focus();
    }, 5);
}
function closePopup() {
    var d = document.querySelector('.popup-overlay');
    if (!d) return;
    var popupContent = d.querySelector('.popup-content-menu');
    d.style.opacity = "0";
   // Sauvegarder scroll
    var scrollElement =
        d.querySelector(".popup-window-menu");
        popupOrigin._popupScrollTop = scrollElement.scrollTop;
    // Remettre les enfants dans leur conteneur d'origine
    while (popupContent.firstChild) {
        popupOrigin.appendChild(popupContent.firstChild);
    }
    popupOrigin = null;
    setTimeout(function(){
        if (d.parentNode) {
            d.parentNode.removeChild(d);
        }
    }, 5);
}
document.addEventListener("keydown", function(e){
    e = e || window.event;
    if (e.key === "Escape" || e.keyCode === 27) {
        var d = document.querySelector('.popup-overlay');
        if (d) closePopup();
    }
});
function openMenuPopup() {
  var container = document.getElementById("popupMenuContent");
  container.innerHTML = window.popupMenuHTML;
  openPopupMenu(container);
}
window.popupMenuHTML =
    '<ul>' +
    '<li><a href="../search.html">Rechercher partout</a></li>' +
    '</ul>' +
    'Portfolio' +
    '<ul>' +
    '<li><a href="../portfolio/arbo.html">Arborescence</a></li>' +
    '<li><a href="https://github.com/gabrielriviere999-commits/portfolio">Dépôt GitHub</a></li>' +
    '<li><a href="https://codeload.github.com/gabrielriviere999-commits/portfolio/zip/refs/heads/main" download>Télécharger dépôt</a></li>' +
    '</ul>' +
    'Outils' +
    '<ul>' +
    '<li><a href="../outils/arbo.html" style="color:#f44;">Arborescence</a></li>' +
    '<ul><li><a href="../ocr/arbo.html" style="color:#f44;">Arborescence ocr</a></li></ul>' +
    '<li><a href="https://github.com/gabrielriviere999-commits/outils" style="color:#f44;">Dépôt GitHub</a></li>' +
    '<ul><li><a href="https://github.com/gabrielriviere999-commits/ocr" style="color:#f44;">Dépôt GitHub ocr</a></li></ul>' +
    '<ul><li><a href="https://github.com/gabrielriviere999-commits/photos360" style="color:#f44;">Dépôt GitHub photos360</a></li></ul>' +
    '<li><a href="https://codeload.github.com/gabrielriviere999-commits/outils/zip/refs/heads/main" style="color:#f44;" download>Télécharger dépôt</a></li>' +
    '<ul><li><a href="https://codeload.github.com/gabrielriviere999-commits/ocr/zip/refs/heads/main" style="color:#f44;" download>Télécharger dépôt ocr</a></li></ul>' +
    '<ul><li><a href="https://codeload.github.com/gabrielriviere999-commits/photos360/zip/refs/heads/main" style="color:#f44;" download>Télécharger dépôt photos360</a></li></ul>' +
    '</ul>' +
    'Linux' +
    '<ul>' +
    '<li><a href="../android/arbo.html" style="color:#0f0;">Arborescence</a></li>' +
    '<li><a href="https://github.com/gabrielriviere999-commits/android" style="color:#0f0;">Dépôt GitHub</a></li>' +
    '<li><a href="https://codeload.github.com/gabrielriviere999-commits/linux/zip/refs/heads/main" style="color:#0f0;" download>Télécharger dépôt</a></li>' +
    '</ul>' +
    'Android' +
    '<ul>' +
    '<li><a href="../android/arbo.html" style="color:#9c0;">Arborescence</a></li>' +
    '<li><a href="https://github.com/gabrielriviere999-commits/android" style="color:#9c0;">Dépôt GitHub</a></li>' +
    '<li><a href="https://codeload.github.com/gabrielriviere999-commits/android/zip/refs/heads/main" style="color:#9c0;" download>Télécharger dépôt</a></li>' +
    '</ul>' +
    'Neocities' +
    '<ul>' +
    '<li><a href="https://gabsrivs.neocities.org">Neocities</a></li>' +
    '</ul>';
