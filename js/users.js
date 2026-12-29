(function (global) {
  const storage = global.BudgetStorage;
  const USERS_KEY = "ogrenci_butce_users_v1";
  const SESSION_KEY = "ogrenci_butce_session_v1";
  const MAX_USERS = 20;
  const MAX_USERNAME = 24;
  const MIN_USERNAME = 3;
  const MAX_PASSWORD = 64;
  const MIN_PASSWORD = 4;
  const MAX_DISPLAY = 40;
  const USERNAME_PATTERN = /^[A-Za-z0-9çğıöşüÇĞİÖŞÜ_-]{3,24}$/;

  function isPlainObject(value) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      return false;
    }
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
  }

  function usernameKey(value) {
    return String(value || "").toLocaleLowerCase("tr-TR");
  }

  function parseUsername(raw) {
    if (typeof raw !== "string") {
      return null;
    }
    const text = raw.replace(/\s+/g, " ").trim();
    if (text.length < MIN_USERNAME || text.length > MAX_USERNAME) {
      return null;
    }
    if (!USERNAME_PATTERN.test(text)) {
      return null;
    }
    if (text === "__proto__" || text === "constructor" || text === "prototype") {
      return null;
    }
    return text;
  }

  function parsePassword(raw, required) {
    if (raw == null || raw === "") {
      return required ? null : "";
    }
    if (typeof raw !== "string") {
      return null;
    }
    if (raw.length < MIN_PASSWORD || raw.length > MAX_PASSWORD) {
      return null;
    }
    if (/[\u0000-\u001F\u007F]/.test(raw)) {
      return null;
    }
    return raw;
  }

  function createUserId() {
    const rand = Math.random().toString(36).slice(2, 10);
    return ("user-" + Date.now().toString(36) + "-" + rand).slice(0, 64);
  }

  function createSalt() {
    const bytes = new Uint8Array(16);
    if (global.crypto && typeof global.crypto.getRandomValues === "function") {
      global.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    let hex = "";
    for (let i = 0; i < bytes.length; i += 1) {
      hex += bytes[i].toString(16).padStart(2, "0");
    }
    return hex;
  }

  function fallbackHash(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return ("00000000" + (hash >>> 0).toString(16)).slice(-8);
  }

  function hashPassword(password, salt) {
    const payload = String(salt || "") + ":" + String(password || "");
    if (global.crypto && global.crypto.subtle && typeof global.crypto.subtle.digest === "function") {
      const encoded = new TextEncoder().encode(payload);
      return global.crypto.subtle.digest("SHA-256", encoded).then(function (buffer) {
        const bytes = new Uint8Array(buffer);
        let hex = "";
        for (let i = 0; i < bytes.length; i += 1) {
          hex += bytes[i].toString(16).padStart(2, "0");
        }
        return hex;
      }).catch(function () {
        return fallbackHash(payload);
      });
    }
    return Promise.resolve(fallbackHash(payload));
  }

  function emptyRegistry() {
    return { version: 1, users: [] };
  }

  function normalizeUser(raw) {
    if (!isPlainObject(raw)) {
      return null;
    }
    const id = storage && typeof storage.isSafeUserId === "function" && storage.isSafeUserId(raw.id)
      ? raw.id
      : null;
    const username = parseUsername(raw.username);
    if (!id || !username) {
      return null;
    }
    const displayName =
      typeof raw.displayName === "string" && raw.displayName.replace(/\s+/g, " ").trim()
        ? raw.displayName.replace(/\s+/g, " ").trim().slice(0, MAX_DISPLAY)
        : username;
    const salt = typeof raw.salt === "string" ? raw.salt.replace(/[^a-f0-9]/gi, "").slice(0, 64) : "";
    const passwordHash =
      typeof raw.passwordHash === "string" ? raw.passwordHash.replace(/[^a-f0-9]/gi, "").slice(0, 128) : "";
    const openAuth = raw.openAuth === true && !passwordHash;
    return {
      id: id,
      username: username,
      displayName: displayName,
      salt: salt,
      passwordHash: passwordHash,
      openAuth: openAuth,
      createdAt: typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 32) : ""
    };
  }

  function normalizeRegistry(input) {
    const registry = emptyRegistry();
    const seenIds = Object.create(null);
    const seenNames = Object.create(null);
    if (!isPlainObject(input) || !Array.isArray(input.users)) {
      return registry;
    }
    const limit = Math.min(input.users.length, MAX_USERS);
    for (let i = 0; i < limit; i += 1) {
      const user = normalizeUser(input.users[i]);
      if (!user) {
        continue;
      }
      const nameKey = usernameKey(user.username);
      if (seenIds[user.id] || seenNames[nameKey]) {
        continue;
      }
      seenIds[user.id] = true;
      seenNames[nameKey] = true;
      registry.users.push(user);
    }
    return registry;
  }

  function readRegistry() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      if (raw == null || raw === "") {
        return emptyRegistry();
      }
      if (!storage || typeof storage.safeParseJson !== "function") {
        return emptyRegistry();
      }
      const parsed = storage.safeParseJson(raw);
      if (!parsed.ok) {
        return emptyRegistry();
      }
      return normalizeRegistry(parsed.value);
    } catch (err) {
      return emptyRegistry();
    }
  }

  function writeRegistry(registry) {
    const normalized = normalizeRegistry(registry);
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(normalized));
      return true;
    } catch (err) {
      return false;
    }
  }

  function publicUser(user) {
    if (!user) {
      return null;
    }
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      openAuth: user.openAuth === true
    };
  }

  function listUsers() {
    const registry = readRegistry();
    const list = [];
    for (let i = 0; i < registry.users.length; i += 1) {
      list.push(publicUser(registry.users[i]));
    }
    return list;
  }

  function findUserById(userId) {
    if (!storage || typeof storage.isSafeUserId !== "function" || !storage.isSafeUserId(userId)) {
      return null;
    }
    const registry = readRegistry();
    for (let i = 0; i < registry.users.length; i += 1) {
      if (registry.users[i].id === userId) {
        return registry.users[i];
      }
    }
    return null;
  }

  function findUserByUsername(username) {
    const parsed = parseUsername(username);
    if (!parsed) {
      return null;
    }
    const key = usernameKey(parsed);
    const registry = readRegistry();
    for (let i = 0; i < registry.users.length; i += 1) {
      if (usernameKey(registry.users[i].username) === key) {
        return registry.users[i];
      }
    }
    return null;
  }

  function readSessionId() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (typeof raw !== "string" || !raw) {
        return null;
      }
      return storage && storage.isSafeUserId(raw) ? raw : null;
    } catch (err) {
      return null;
    }
  }

  function writeSessionId(userId) {
    try {
      if (!userId) {
        localStorage.removeItem(SESSION_KEY);
        return true;
      }
      if (!storage || !storage.isSafeUserId(userId)) {
        return false;
      }
      localStorage.setItem(SESSION_KEY, userId);
      return true;
    } catch (err) {
      return false;
    }
  }

  function getSessionUser() {
    const sessionId = readSessionId();
    if (!sessionId) {
      return null;
    }
    return publicUser(findUserById(sessionId));
  }

  function setSession(userId) {
    const user = findUserById(userId);
    if (!user) {
      return false;
    }
    if (!writeSessionId(user.id)) {
      return false;
    }
    if (storage && typeof storage.setActiveUserId === "function") {
      storage.setActiveUserId(user.id);
    }
    return true;
  }

  function clearSession() {
    writeSessionId(null);
    if (storage && typeof storage.setActiveUserId === "function") {
      storage.setActiveUserId(null);
    }
    return true;
  }

  function findDefaultUser(registry) {
    const users = registry && Array.isArray(registry.users) ? registry.users : [];
    for (let i = 0; i < users.length; i += 1) {
      if (usernameKey(users[i].username) === "varsayilan") {
        return users[i];
      }
    }
    return users.length ? users[0] : null;
  }

  function migrateLegacy() {
    if (!storage || typeof storage.readLegacyRaw !== "function") {
      return { migrated: false, user: null };
    }
    const legacyRaw = storage.readLegacyRaw();
    if (legacyRaw == null || legacyRaw === "") {
      return { migrated: false, user: null };
    }

    const registry = readRegistry();
    let target = findDefaultUser(registry);
    if (!target) {
      if (registry.users.length >= MAX_USERS) {
        return { migrated: false, user: null };
      }
      target = {
        id: createUserId(),
        username: "varsayilan",
        displayName: "Varsayılan üye",
        salt: "",
        passwordHash: "",
        openAuth: true,
        createdAt: storage.todayStamp ? storage.todayStamp() : ""
      };
      registry.users.push(target);
      if (!writeRegistry(registry)) {
        return { migrated: false, user: null };
      }
    }

    const result =
      typeof storage.migrateLegacyToUser === "function"
        ? storage.migrateLegacyToUser(target.id)
        : { migrated: false };
    return {
      migrated: Boolean(result && result.migrated),
      user: publicUser(target)
    };
  }

  function bootstrap() {
    const migration = migrateLegacy();
    const sessionUser = getSessionUser();
    if (sessionUser) {
      setSession(sessionUser.id);
      return { user: sessionUser, migration: migration };
    }
    if (migration.migrated && migration.user) {
      setSession(migration.user.id);
      return { user: migration.user, migration: migration };
    }
    clearSession();
    return { user: null, migration: migration };
  }

  function validateRegisterInput(raw) {
    const errors = {};
    if (!isPlainObject(raw)) {
      return { ok: false, errors: { form: "Geçersiz form verisi." } };
    }
    const username = parseUsername(raw.username);
    if (!username) {
      errors.username = "Kullanıcı adı 3-24 karakter olmalı; harf, rakam, _ veya - kullanın.";
    } else if (findUserByUsername(username)) {
      errors.username = "Bu kullanıcı adı zaten kayıtlı.";
    }
    const password = parsePassword(raw.password, true);
    if (!password) {
      errors.password = "Şifre 4-64 karakter olmalı.";
    }
    if (typeof raw.passwordConfirm === "string" && raw.passwordConfirm !== raw.password) {
      errors.passwordConfirm = "Şifreler eşleşmiyor.";
    } else if (password && raw.passwordConfirm !== raw.password) {
      errors.passwordConfirm = "Şifreler eşleşmiyor.";
    }
    if (readRegistry().users.length >= MAX_USERS) {
      errors.form = "Üye sınırına ulaşıldı.";
    }
    return {
      ok: Object.keys(errors).length === 0,
      username: username,
      password: password,
      errors: errors
    };
  }

  function register(raw) {
    const checked = validateRegisterInput(raw);
    if (!checked.ok) {
      return Promise.resolve({ ok: false, user: null, errors: checked.errors });
    }
    const salt = createSalt();
    return hashPassword(checked.password, salt).then(function (passwordHash) {
      const registry = readRegistry();
      if (registry.users.length >= MAX_USERS) {
        return { ok: false, user: null, errors: { form: "Üye sınırına ulaşıldı." } };
      }
      if (findUserByUsername(checked.username)) {
        return { ok: false, user: null, errors: { username: "Bu kullanıcı adı zaten kayıtlı." } };
      }
      const user = {
        id: createUserId(),
        username: checked.username,
        displayName: checked.username,
        salt: salt,
        passwordHash: passwordHash,
        openAuth: false,
        createdAt: storage && storage.todayStamp ? storage.todayStamp() : ""
      };
      registry.users.push(user);
      if (!writeRegistry(registry)) {
        return { ok: false, user: null, errors: { form: "Üye kaydedilemedi." } };
      }
      setSession(user.id);
      return { ok: true, user: publicUser(user), errors: {} };
    });
  }

  function login(raw) {
    if (!isPlainObject(raw)) {
      return Promise.resolve({ ok: false, user: null, errors: { form: "Geçersiz form verisi." } });
    }
    const user = findUserByUsername(raw.username);
    if (!user) {
      return Promise.resolve({
        ok: false,
        user: null,
        errors: { username: "Kullanıcı adı veya şifre hatalı." }
      });
    }
    if (user.openAuth) {
      setSession(user.id);
      return Promise.resolve({ ok: true, user: publicUser(user), errors: {} });
    }
    const password = parsePassword(raw.password, true);
    if (!password) {
      return Promise.resolve({
        ok: false,
        user: null,
        errors: { password: "Şifre 4-64 karakter olmalı." }
      });
    }
    return hashPassword(password, user.salt).then(function (passwordHash) {
      if (passwordHash !== user.passwordHash) {
        return { ok: false, user: null, errors: { password: "Kullanıcı adı veya şifre hatalı." } };
      }
      setSession(user.id);
      return { ok: true, user: publicUser(user), errors: {} };
    });
  }

  function switchUser(userId) {
    const user = findUserById(userId);
    if (!user) {
      return { ok: false, user: null, error: "Üye bulunamadı." };
    }
    if (!setSession(user.id)) {
      return { ok: false, user: null, error: "Üye değiştirilemedi." };
    }
    return { ok: true, user: publicUser(user), error: null };
  }

  global.BudgetUsers = {
    USERS_KEY: USERS_KEY,
    SESSION_KEY: SESSION_KEY,
    MAX_USERS: MAX_USERS,
    parseUsername: parseUsername,
    listUsers: listUsers,
    findUserById: function (userId) {
      return publicUser(findUserById(userId));
    },
    getSessionUser: getSessionUser,
    setSession: setSession,
    clearSession: clearSession,
    bootstrap: bootstrap,
    migrateLegacy: migrateLegacy,
    register: register,
    login: login,
    switchUser: switchUser
  };
})(window);
