// ===== ฟังก์ชันที่ทุกหน้าใช้ร่วมกัน =====
(function () {
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  async function api(action, data = {}, opts = {}) {
    const url = window.GB_CONFIG && window.GB_CONFIG.API_URL;
    if (!url || url.indexOf('http') !== 0) throw new Error('ยังไม่ได้ตั้งค่า API_URL ในไฟล์ config.js');
    let res;
    try {
      // ส่งเป็น text/plain เพื่อไม่ให้เบราว์เซอร์ส่ง preflight (Apps Script ไม่รองรับ)
      res = await fetch(url, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data)), redirect: 'follow' });
    } catch (e) {
      throw new Error('เชื่อมต่อไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
    }
    let json;
    try { json = await res.json(); } catch (e) { throw new Error('ระบบตอบกลับผิดรูปแบบ กรุณาลองใหม่'); }
    if (!json.ok) {
      const err = new Error(json.error || 'เกิดข้อผิดพลาด');
      err.expired = json.error === 'SESSION_EXPIRED';
      if (err.expired) err.message = 'หมดเวลาการใช้งาน กรุณาเข้าสู่ระบบใหม่';
      throw err;
    }
    return json;
  }

  const fmt = n => Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtInt = n => Number(n || 0).toLocaleString('th-TH');
  const pct = n => (Number(n || 0) * 100).toFixed(0) + '%';
  const time = iso => { if (!iso) return ''; const d = new Date(iso); return d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }); };
  const dateTime = iso => { if (!iso) return ''; const d = new Date(iso); return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }) + ' ' + time(iso); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = name => String(name || '?').trim().slice(0, 2);

  function toast(msg, kind) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg;
    el.className = 'toast show ' + (kind || '');
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.className = 'toast'; }, 3200);
  }

  window.GB = { api, store, fmt, fmtInt, pct, time, dateTime, esc, initials, toast };
})();
