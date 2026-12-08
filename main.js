// =========================================================
//  موقع شركة تسريع — سكربت الصفحة
// =========================================================

// ---------- قائمة الموبايل ----------
const menuBtn = document.getElementById("menuIcon");
const navbar = document.getElementById("navbar");

function closeMenu() {
    if (!navbar || !menuBtn) return;
    navbar.classList.remove("active");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "فتح القائمة");
}

function openMenu() {
    if (!navbar || !menuBtn) return;
    navbar.classList.add("active");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "قفل القائمة");
}

if (menuBtn && navbar) {
    menuBtn.addEventListener("click", () => {
        if (navbar.classList.contains("active")) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    // أي لينك جوه القائمة يقفلها
    navbar.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    // Esc يقفل القائمة ويرجّع الفوكس للزرار
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && navbar.classList.contains("active")) {
            closeMenu();
            menuBtn.focus();
        }
    });

    // ضغطة برة القائمة تقفلها
    document.addEventListener("click", (e) => {
        if (!navbar.classList.contains("active")) return;
        if (navbar.contains(e.target) || menuBtn.contains(e.target)) return;
        closeMenu();
    });
}

// ---------- هيدر بيتغير لونه بعد أول شاشة ----------
const header = document.getElementById("header");
let ticking = false;

function onScroll() {
    if (!header) return;
    if (window.scrollY > window.innerHeight) {
        header.classList.add("scrolled");
    } else {
        header.classList.remove("scrolled");
    }
    updateFab();
    ticking = false;
}

// الزرار العائم: بيظهر بعد الهيرو، وبيختفي في الأقسام اللي فيها أزرار وأرقام بنفسها
const fabZones = document.querySelectorAll("#quote, #contact, .footer");
let zoneInView = false;

function updateFab() {
    const pastHero = window.scrollY > window.innerHeight * 0.7;
    document.body.classList.toggle("fab-visible", pastHero && !zoneInView);
}

if ("IntersectionObserver" in window && fabZones.length) {
    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                entry.target.dataset.inview = entry.isIntersecting ? "1" : "";
            });
            zoneInView = Array.prototype.some.call(fabZones, (el) => el.dataset.inview === "1");
            updateFab();
        },
        { rootMargin: "0px 0px -60px 0px", threshold: 0 }
    );
    fabZones.forEach((el) => io.observe(el));
}

window.addEventListener(
    "scroll",
    () => {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(onScroll);
        }
    },
    { passive: true }
);
onScroll();

// ---------- سنة الفوتر ----------
const yearEl = document.getElementById("year");
if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
}

// =========================================================
//  نموذج طلب عرض السعر
//  الفورم بيجهّز الرسالة كاملة (اسم، موبايل، نوع الشغل،
//  المكان، التفاصيل) وبعتها على واتساب الشركة بضغطة، أو
//  على إيميل الشركة من برنامج الإيميل عند الزائر.
//  مفيش أي خدمة خارجية ومفيش أي تفعيل مطلوب.
// =========================================================
const COMPANY_WHATSAPP = "201044445031";
const COMPANY_EMAIL = "a.shafek@tasrea.com";

const form = document.getElementById("quoteForm");
const statusEl = document.getElementById("formStatus");
const sendWaBtn = document.getElementById("sendWa");
const sendMailBtn = document.getElementById("sendMail");

const fields = {
    name: { el: document.getElementById("name"), err: document.getElementById("nameErr") },
    phone: { el: document.getElementById("phone"), err: document.getElementById("phoneErr") },
    email: { el: document.getElementById("email"), err: document.getElementById("emailErr") },
    service: { el: document.getElementById("service"), err: document.getElementById("serviceErr") },
    place: { el: document.getElementById("place"), err: document.getElementById("placeErr") },
    message: { el: document.getElementById("message"), err: document.getElementById("messageErr") },
};

function setError(field, message) {
    if (!field || !field.el) return;
    if (message) {
        field.el.setAttribute("aria-invalid", "true");
        if (field.err) {
            field.err.textContent = message;
            field.err.hidden = false;
        }
    } else {
        field.el.removeAttribute("aria-invalid");
        if (field.err) {
            field.err.textContent = "";
            field.err.hidden = true;
        }
    }
}

function clearAllErrors() {
    Object.values(fields).forEach((f) => setError(f, ""));
}

function digitsOnly(value) {
    return (value || "").replace(/[\s\-()]/g, "").replace(/^\+?20/, "0");
}

function validate() {
    clearAllErrors();
    let firstBad = null;

    const name = fields.name.el.value.trim();
    if (name.length < 3) {
        setError(fields.name, "اكتب الاسم (3 حروف على الأقل)");
        firstBad = firstBad || fields.name.el;
    }

    const phone = digitsOnly(fields.phone.el.value);
    if (!/^01[0125][0-9]{8}$/.test(phone)) {
        setError(fields.phone, "اكتب رقم مصري صحيح (11 رقم يبدأ بـ 01)");
        firstBad = firstBad || fields.phone.el;
    }

    const email = fields.email.el.value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setError(fields.email, "الإيميل مش مظبوط");
        firstBad = firstBad || fields.email.el;
    }

    if (!fields.service.el.value) {
        setError(fields.service, "اختار نوع الشغل");
        firstBad = firstBad || fields.service.el;
    }

    const place = fields.place.el.value.trim();
    if (place.length < 3) {
        setError(fields.place, "اكتب المكان أو المحافظة");
        firstBad = firstBad || fields.place.el;
    }

    const message = fields.message.el.value.trim();
    if (message.length < 10) {
        setError(fields.message, "اكتب تفاصيل الشغل (10 حروف على الأقل)");
        firstBad = firstBad || fields.message.el;
    }

    if (firstBad) {
        firstBad.focus();
        return false;
    }
    return true;
}

function showStatus(kind, text) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.remove("is-ok", "is-err");
    if (kind) statusEl.classList.add(kind === "ok" ? "is-ok" : "is-err");
}

function buildMessageText() {
    const lines = [
        "طلب عرض سعر من الموقع",
        "الاسم: " + fields.name.el.value.trim(),
        "الموبايل: " + fields.phone.el.value.trim(),
    ];
    const email = fields.email.el.value.trim();
    if (email) lines.push("الإيميل: " + email);
    lines.push("نوع الشغل: " + fields.service.el.value);
    lines.push("المكان: " + fields.place.el.value.trim());
    lines.push("التفاصيل: " + fields.message.el.value.trim());
    return lines.join("\n");
}

Object.values(fields).forEach((f) => {
    if (!f.el) return;
    const clear = () => setError(f, "");
    f.el.addEventListener("input", clear);
    f.el.addEventListener("change", clear);
});

function botFilledHoneypot() {
    const honey = form && form.querySelector('input[name="_honey"]');
    return !!(honey && honey.value);
}

function sendToWhatsApp() {
    if (!validate()) {
        showStatus("err", "فيه بيانات ناقصة فوق، ظبطها وبعتها تاني.");
        return;
    }
    if (botFilledHoneypot()) return;
    const url = "https://wa.me/" + COMPANY_WHATSAPP + "?text=" + encodeURIComponent(buildMessageText());
    window.open(url, "_blank", "noopener");
    showStatus("ok", "جهّزنا طلبك على واتساب — دوس إرسال في الواتساب وهنرد عليك على طول.");
}

function sendToEmail() {
    if (!validate()) {
        showStatus("err", "فيه بيانات ناقصة فوق، ظبطها وبعتها تاني.");
        return;
    }
    if (botFilledHoneypot()) return;
    const subject = "طلب عرض سعر — " + (fields.service.el.value || "الموقع");
    const href =
        "mailto:" + COMPANY_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(buildMessageText());
    window.location.href = href;
    showStatus("ok", "فتحنا برنامج الإيميل عندك والرسالة جاهزة — دوس إرسال.");
}

if (sendWaBtn) sendWaBtn.addEventListener("click", sendToWhatsApp);
if (sendMailBtn) sendMailBtn.addEventListener("click", sendToEmail);

if (form) {
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        sendToWhatsApp();
    });
}
