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
    ticking = false;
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
//  الإرسال على إيميل الشركة عن طريق FormSubmit (مجاني،
//  ومحتاج تفعيل مرة واحدة على الإيميل). لو الإرسال وقع
//  لأي سبب، المستخدم بيكمل على واتساب أو الإيميل على طول.
// =========================================================
const FORM_ENDPOINT = "https://formsubmit.co/ajax/a.shafek@tasrea.com";
const COMPANY_WHATSAPP = "201044445031";
const COMPANY_EMAIL = "a.shafek@tasrea.com";

const form = document.getElementById("quoteForm");
const statusEl = document.getElementById("formStatus");
const fallbackEl = document.getElementById("formFallback");
const fallbackWa = document.getElementById("fallbackWa");
const fallbackMail = document.getElementById("fallbackMail");
const submitBtn = document.getElementById("submitBtn");
const submitText = document.getElementById("submitText");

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
    statusEl.classList.add(kind === "ok" ? "is-ok" : "is-err");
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

// يجهّز بدائل الإرسال (واتساب + إيميل) بنفس بيانات الفورم
function refreshFallbacks() {
    const text = buildMessageText();
    if (fallbackWa) {
        fallbackWa.href = "https://wa.me/" + COMPANY_WHATSAPP + "?text=" + encodeURIComponent(text);
    }
    if (fallbackMail) {
        const subject = "طلب عرض سعر — " + (fields.service.el.value || "الموقع");
        fallbackMail.href =
            "mailto:" + COMPANY_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
    }
}

Object.values(fields).forEach((f) => {
    if (!f.el) return;
    const clear = () => {
        setError(f, "");
        refreshFallbacks();
    };
    f.el.addEventListener("input", clear);
    f.el.addEventListener("change", clear);
    f.el.addEventListener("blur", () => {
        if (f.el.getAttribute("aria-invalid") === "true") refreshFallbacks();
    });
});

function setLoading(isLoading) {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    if (submitText) {
        submitText.textContent = isLoading ? "بيتبعت..." : "ابعت الطلب";
    }
}

if (form) {
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const honey = form.querySelector('input[name="_honey"]');
        if (honey && honey.value) {
            // بوت — نسيب الشكل كأنه نجح من غير ما نبعت
            showStatus("ok", "تم استلام طلبك، هنكلمك في أقرب وقت.");
            return;
        }

        if (!validate()) {
            showStatus("err", "فيه بيانات ناقصة فوق، ظبطها وبعتها تاني.");
            return;
        }

        refreshFallbacks();
        setLoading(true);
        showStatus("ok", "");
        statusEl.classList.remove("is-ok", "is-err");
        statusEl.textContent = "";

        const payload = {
            name: fields.name.el.value.trim(),
            phone: fields.phone.el.value.trim(),
            email: fields.email.el.value.trim() || "—",
            service: fields.service.el.value,
            place: fields.place.el.value.trim(),
            message: fields.message.el.value.trim(),
            _subject: "طلب عرض سعر جديد من الموقع — " + fields.name.el.value.trim(),
            _template: "table",
            _captcha: "false",
        };

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);

        try {
            const res = await fetch(FORM_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(payload),
                signal: controller.signal,
            });
            clearTimeout(timer);
            if (!res.ok) throw new Error("HTTP " + res.status);

            showStatus("ok", "تم استلام طلبك. هنكلمك على الرقم اللي كتبته في أقرب وقت.");
            form.reset();
            clearAllErrors();
            if (fallbackEl) fallbackEl.hidden = true;
        } catch (err) {
            clearTimeout(timer);
            showStatus(
                "err",
                "الإرسال مامشيش دلوقتي. بياناتك لسه في الفورم — ابعتهم على واتساب أو الإيميل من الأزرار اللي تحت."
            );
            if (fallbackEl) fallbackEl.hidden = false;
        } finally {
            setLoading(false);
        }
    });
}

refreshFallbacks();
