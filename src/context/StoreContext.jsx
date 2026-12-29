import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '../config/firebase.js';
import { readFileAsDataUrl, shouldUseImageKit, uploadToImageKit } from '../config/media.js';
import { DEFAULT_SETTINGS } from '../data/defaultSettings.js';
import { SEED_BRANDS, SEED_CATEGORIES, SEED_PRODUCTS } from '../data/seedCatalog.js';

const StoreContext = createContext(null);

const KEYS = {
  products: 'imstech_products_v1',
  categories: 'imstech_categories_v1',
  brands: 'imstech_brands_v1',
  settings: 'imstech_settings_v1',
  orders: 'imstech_orders_v1',
  repairs: 'imstech_repairs_v1',
  newsletter: 'imstech_newsletter_v1'
};

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota error
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => readLocal(KEYS.products, SEED_PRODUCTS));
  const [categories, setCategories] = useState(() => readLocal(KEYS.categories, SEED_CATEGORIES));
  const [brands, setBrands] = useState(() => readLocal(KEYS.brands, SEED_BRANDS));
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readLocal(KEYS.settings, {})
  }));
  const [orders, setOrders] = useState(() => readLocal(KEYS.orders, []));
  const [repairs, setRepairs] = useState(() => readLocal(KEYS.repairs, []));
  const [messages, setMessages] = useState(() => readLocal('imstech_messages_v1', []));
  const [subscribers, setSubscribers] = useState(() => readLocal(KEYS.newsletter, []));
  const [blogPosts, setBlogPosts] = useState(() => readLocal('imstech_blog_v1', []));
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function hydrateFromFirestore() {
      try {
        const [prodSnap, catSnap, brandSnap, setSnap, blogSnap] = await Promise.all([
          getDocs(collection(db, 'products')),
          getDocs(collection(db, 'categories')),
          getDocs(collection(db, 'brands')),
          getDocs(collection(db, 'settings')),
          getDocs(collection(db, 'blog'))
        ]);

        if (cancelled) return;

        if (!prodSnap.empty) {
          const list = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setProducts(list);
          writeLocal(KEYS.products, list);
        }
        if (!catSnap.empty) {
          const list = catSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setCategories(list);
          writeLocal(KEYS.categories, list);
        }
        if (!brandSnap.empty) {
          const list = brandSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setBrands(list);
          writeLocal(KEYS.brands, list);
        }
        const storeDoc = setSnap.docs.find((d) => d.id === 'store');
        if (storeDoc) {
          const merged = { ...DEFAULT_SETTINGS, ...storeDoc.data() };
          setSettings(merged);
          writeLocal(KEYS.settings, merged);
        }
        if (!blogSnap.empty) {
          const list = blogSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setBlogPosts(list);
          writeLocal('imstech_blog_v1', list);
        }
      } catch (err) {
        console.warn('Firestore hydration failed, using local seed data:', err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    hydrateFromFirestore();
    return () => {
      cancelled = true;
    };
  }, []);

  async function refreshOrders(ownerUid = null) {
    if (!isFirebaseConfigured || !db) {
      const local = readLocal(KEYS.orders, []);
      setOrders(local);
      return local;
    }
    try {
      const q = ownerUid
        ? query(collection(db, 'orders'), where('userId', '==', ownerUid), orderBy('createdAt', 'desc'))
        : query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setOrders(list);
      if (!ownerUid) writeLocal(KEYS.orders, list);
      return list;
    } catch {
      return orders;
    }
  }

  async function refreshRepairs() {
    if (!isFirebaseConfigured || !db) {
      setRepairs(readLocal(KEYS.repairs, []));
      return readLocal(KEYS.repairs, []);
    }
    try {
      const q = query(collection(db, 'repairs'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setRepairs(list);
      writeLocal(KEYS.repairs, list);
      return list;
    } catch {
      return repairs;
    }
  }

  async function uploadImageFile(file, folder = 'products') {
    if (!file) return '';

    // 1. Prefer ImageKit signed upload via Render backend
    if (shouldUseImageKit()) {
      try {
        return await uploadToImageKit(file, `/imstech/${folder}`);
      } catch (err) {
        console.warn('ImageKit upload unavailable, falling back:', err.message);
      }
    }

    // 2. Fallback to Firebase Storage when configured
    if (isFirebaseConfigured && storage) {
      try {
        const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const storageRef = ref(storage, `${folder}/${safeName}`);
        await uploadBytes(storageRef, file);
        return await getDownloadURL(storageRef);
      } catch (err) {
        console.warn('Firebase Storage upload unavailable, falling back to local preview:', err.message);
      }
    }

    // 3. Graceful local data URL preview
    return readFileAsDataUrl(file);
  }

  async function saveProduct(product) {
    const id = product.id || `prod-${Date.now()}`;
    const payload = {
      ...product,
      id,
      priceUgx: Number(product.priceUgx || 0),
      compareAtUgx: Number(product.compareAtUgx || 0),
      stock: Number(product.stock ?? 0),
      rating: Number(product.rating || 4.8),
      reviewCount: Number(product.reviewCount || 0),
      images: Array.isArray(product.images) ? product.images.filter(Boolean) : [],
      updatedAt: new Date().toISOString()
    };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'products', id), {
        ...payload,
        updatedAt: serverTimestamp()
      });
    }
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === id);
      const next = exists ? prev.map((p) => (p.id === id ? payload : p)) : [payload, ...prev];
      writeLocal(KEYS.products, next);
      return next;
    });
    return payload;
  }

  async function deleteProduct(productId) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'products', productId));
    }
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== productId);
      writeLocal(KEYS.products, next);
      return next;
    });
  }

  async function saveCategory(cat) {
    const id = cat.id || cat.slug || `cat-${Date.now()}`;
    const payload = { ...cat, id };
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'categories', id), payload, { merge: true });
    }
    setCategories((prev) => {
      const exists = prev.some((c) => c.id === id);
      const next = exists ? prev.map((c) => (c.id === id ? payload : c)) : [...prev, payload];
      writeLocal(KEYS.categories, next);
      return next;
    });
    return payload;
  }

  async function deleteCategory(id) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'categories', id));
    }
    setCategories((prev) => {
      const next = prev.filter((c) => c.id !== id);
      writeLocal(KEYS.categories, next);
      return next;
    });
  }

  async function saveBrand(brand) {
    const id = brand.id || brand.slug || `brand-${Date.now()}`;
    const payload = { ...brand, id };
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'brands', id), payload, { merge: true });
    }
    setBrands((prev) => {
      const exists = prev.some((b) => b.id === id);
      const next = exists ? prev.map((b) => (b.id === id ? payload : b)) : [...prev, payload];
      writeLocal(KEYS.brands, next);
      return next;
    });
    return payload;
  }

  async function deleteBrand(id) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'brands', id));
    }
    setBrands((prev) => {
      const next = prev.filter((b) => b.id !== id);
      writeLocal(KEYS.brands, next);
      return next;
    });
  }

  async function saveSettings(updates) {
    const merged = { ...settings, ...updates };
    if (isFirebaseConfigured && db) {
      await setDoc(
        doc(db, 'settings', 'store'),
        { ...merged, updatedAt: serverTimestamp() },
        { merge: true }
      );
    }
    setSettings(merged);
    writeLocal(KEYS.settings, merged);
    return merged;
  }

  async function createOrder(orderData) {
    const paymentStatus =
      orderData.paymentMethod === 'Card on Pickup' ? 'Awaiting Payment' : 'Pending Verification';
    const localRecord = {
      ...orderData,
      status: 'Pending',
      paymentStatus: orderData.paymentStatus || paymentStatus,
      createdAt: new Date().toISOString()
    };
    if (isFirebaseConfigured && db) {
      const refDoc = await addDoc(collection(db, 'orders'), {
        ...orderData,
        status: 'Pending',
        paymentStatus: orderData.paymentStatus || paymentStatus,
        createdAt: serverTimestamp()
      });
      localRecord.id = refDoc.id;
    } else {
      localRecord.id = `ord-${Date.now()}`;
    }
    setOrders((prev) => {
      const next = [localRecord, ...prev];
      writeLocal(KEYS.orders, next);
      return next;
    });
    return localRecord;
  }

  async function updateOrder(orderId, updates) {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'orders', orderId), {
        ...updates,
        updatedAt: serverTimestamp()
      });
    }
    setOrders((prev) => {
      const next = prev.map((o) => (o.id === orderId ? { ...o, ...updates } : o));
      writeLocal(KEYS.orders, next);
      return next;
    });
  }

  async function updateOrderStatus(orderId, status) {
    return updateOrder(orderId, { status });
  }

  async function lookupOrderByNumber(orderNumber) {
    const num = String(orderNumber || '').trim().toUpperCase();
    if (!num) return null;
    if (isFirebaseConfigured && db) {
      try {
        const q = query(collection(db, 'orders'), where('orderNumber', '==', num));
        const snap = await getDocs(q);
        if (!snap.empty) {
          return { id: snap.docs[0].id, ...snap.docs[0].data() };
        }
      } catch {
        // Fallback to local cache
      }
    }
    const localList = readLocal(KEYS.orders, []);
    return localList.find((o) => String(o.orderNumber || '').toUpperCase() === num) || null;
  }

  async function refreshMessages() {
    if (!isFirebaseConfigured || !db) {
      const local = readLocal('imstech_messages_v1', []);
      setMessages(local);
      return local;
    }
    try {
      const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMessages(list);
      writeLocal('imstech_messages_v1', list);
      return list;
    } catch {
      return messages;
    }
  }

  async function submitMessage(msg) {
    const payload = {
      name: String(msg.name || '').trim().slice(0, 120),
      phone: String(msg.phone || '').trim().slice(0, 60),
      email: String(msg.email || '').trim().slice(0, 120),
      subject: String(msg.subject || 'Store Inquiry').trim().slice(0, 140),
      message: String(msg.message || '').trim().slice(0, 2000),
      read: false
    };
    if (isFirebaseConfigured && db) {
      const refDoc = await addDoc(collection(db, 'messages'), {
        ...payload,
        createdAt: serverTimestamp()
      });
      setMessages((prev) => [{ id: refDoc.id, ...payload, createdAt: new Date().toISOString() }, ...prev]);
    } else {
      const local = { id: `msg-${Date.now()}`, ...payload, createdAt: new Date().toISOString() };
      setMessages((prev) => {
        const next = [local, ...prev];
        writeLocal('imstech_messages_v1', next);
        return next;
      });
    }
  }

  async function toggleMessageRead(id, read) {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'messages', id), { read: Boolean(read), updatedAt: serverTimestamp() });
    }
    setMessages((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, read: Boolean(read) } : m));
      writeLocal('imstech_messages_v1', next);
      return next;
    });
  }

  async function deleteMessage(id) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'messages', id));
    }
    setMessages((prev) => {
      const next = prev.filter((m) => m.id !== id);
      writeLocal('imstech_messages_v1', next);
      return next;
    });
  }

  async function refreshSubscribers() {
    if (!isFirebaseConfigured || !db) {
      const local = readLocal(KEYS.newsletter, []);
      setSubscribers(local);
      return local;
    }
    try {
      const q = query(collection(db, 'newsletter'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setSubscribers(list);
      return list;
    } catch {
      return subscribers;
    }
  }

  async function saveBlogPost(post) {
    const id = post.id || post.slug || `post-${Date.now()}`;
    const payload = {
      ...post,
      id,
      status: post.status || 'Published',
      updatedAt: new Date().toISOString()
    };
    if (isFirebaseConfigured && db) {
      await setDoc(
        doc(db, 'blog', id),
        { ...post, id, status: post.status || 'Published', updatedAt: serverTimestamp(), createdAt: post.createdAt || serverTimestamp() },
        { merge: true }
      );
    }
    setBlogPosts((prev) => {
      const exists = prev.some((p) => p.id === id);
      const next = exists ? prev.map((p) => (p.id === id ? payload : p)) : [payload, ...prev];
      writeLocal('imstech_blog_v1', next);
      return next;
    });
    return payload;
  }

  async function deleteBlogPost(id) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'blog', id));
    }
    setBlogPosts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      writeLocal('imstech_blog_v1', next);
      return next;
    });
  }

  async function createRepairReport(reportData) {
    const record = {
      ...reportData,
      status: 'New',
      createdAt: new Date().toISOString()
    };
    if (isFirebaseConfigured && db) {
      const refDoc = await addDoc(collection(db, 'repairs'), {
        ...record,
        createdAt: serverTimestamp()
      });
      record.id = refDoc.id;
    } else {
      record.id = `rpr-${Date.now()}`;
    }
    setRepairs((prev) => {
      const next = [record, ...prev];
      writeLocal(KEYS.repairs, next);
      return next;
    });
    return record;
  }

  async function updateRepairStatus(repairId, status) {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'repairs', repairId), {
        status,
        updatedAt: serverTimestamp()
      });
    }
    setRepairs((prev) => {
      const next = prev.map((r) => (r.id === repairId ? { ...r, status } : r));
      writeLocal(KEYS.repairs, next);
      return next;
    });
  }

  async function subscribeNewsletter(email) {
    const clean = email.trim().toLowerCase();
    if (!clean) return;
    if (isFirebaseConfigured && db) {
      await addDoc(collection(db, 'newsletter'), {
        email: clean,
        createdAt: serverTimestamp()
      });
    }
    const list = readLocal(KEYS.newsletter, []);
    if (!list.includes(clean)) {
      writeLocal(KEYS.newsletter, [clean, ...list]);
    }
  }

  async function seedFirestoreNow() {
    if (!isFirebaseConfigured || !db) {
      setProducts(SEED_PRODUCTS);
      setCategories(SEED_CATEGORIES);
      setBrands(SEED_BRANDS);
      setSettings(DEFAULT_SETTINGS);
      writeLocal(KEYS.products, SEED_PRODUCTS);
      writeLocal(KEYS.categories, SEED_CATEGORIES);
      writeLocal(KEYS.brands, SEED_BRANDS);
      writeLocal(KEYS.settings, DEFAULT_SETTINGS);
      return;
    }
    const batch = writeBatch(db);
    SEED_CATEGORIES.forEach((c) => batch.set(doc(db, 'categories', c.id), c));
    SEED_BRANDS.forEach((b) => batch.set(doc(db, 'brands', b.id), b));
    SEED_PRODUCTS.forEach((p) => batch.set(doc(db, 'products', p.id), p));
    batch.set(doc(db, 'settings', 'store'), DEFAULT_SETTINGS, { merge: true });
    await batch.commit();
    setCategories(SEED_CATEGORIES);
    setBrands(SEED_BRANDS);
    setProducts(SEED_PRODUCTS);
    setSettings(DEFAULT_SETTINGS);
  }

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        brands,
        settings,
        orders,
        repairs,
        messages,
        subscribers,
        blogPosts,
        loading,
        isFirebaseConfigured,
        uploadImageFile,
        saveProduct,
        deleteProduct,
        saveCategory,
        deleteCategory,
        saveBrand,
        deleteBrand,
        saveSettings,
        createOrder,
        refreshOrders,
        updateOrder,
        updateOrderStatus,
        lookupOrderByNumber,
        createRepairReport,
        refreshRepairs,
        updateRepairStatus,
        refreshMessages,
        submitMessage,
        toggleMessageRead,
        deleteMessage,
        refreshSubscribers,
        saveBlogPost,
        deleteBlogPost,
        subscribeNewsletter,
        seedFirestoreNow
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
