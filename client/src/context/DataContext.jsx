import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';
import {
  DEFAULT_MARKET_ORDER,
  detectCategoryAndType,
  makeProductDocId,
  normalizeText,
} from '../utils/categories';
import { resolveCanonicalInput } from '../utils/catalog';
import {
  computeNextAvgInterval,
  computeProductScore,
  toDate,
} from '../utils/analytics';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [categoryOrder, setCategoryOrder] = useState(DEFAULT_MARKET_ORDER);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || !db) {
      setItems([]);
      setProducts([]);
      setPurchases([]);
      setCategoryOrder(DEFAULT_MARKET_ORDER);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    let itemsReady = false;

    const unsubItems = onSnapshot(
      query(collection(db, 'items'), where('userId', '==', user.uid)),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setItems(list);
        itemsReady = true;
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Items snapshot error:', err);
        setError('Liste yüklenemedi. Firestore kurallarını kontrol edin.');
        setLoading(false);
      }
    );

    const unsubProducts = onSnapshot(
      query(collection(db, 'products'), where('userId', '==', user.uid)),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProducts(list);
      },
      (err) => {
        console.error('Products snapshot error:', err);
        if (itemsReady) setError('Ürün kataloğu okunamadı. Firestore kurallarını güncelleyin.');
      }
    );

    const unsubPurchases = onSnapshot(
      query(collection(db, 'purchases'), where('userId', '==', user.uid)),
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            const ta = toDate(a.purchasedAt)?.getTime() ?? Date.now();
            const tb = toDate(b.purchasedAt)?.getTime() ?? Date.now();
            return tb - ta;
          });
        setPurchases(list);
      },
      (err) => {
        console.error('Purchases snapshot error:', err);
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'userSettings', user.uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.categoryOrder) && data.categoryOrder.length > 0) {
            const merged = [
              ...data.categoryOrder.filter((id) => DEFAULT_MARKET_ORDER.includes(id)),
              ...DEFAULT_MARKET_ORDER.filter((id) => !data.categoryOrder.includes(id)),
            ];
            setCategoryOrder(merged);
            return;
          }
        }
        setCategoryOrder(DEFAULT_MARKET_ORDER);
      },
      (err) => {
        console.error('Settings snapshot error:', err);
      }
    );

    return () => {
      unsubItems();
      unsubProducts();
      unsubPurchases();
      unsubSettings();
    };
  }, [user]);

  const productsByKey = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const key = p.normalizedKey || normalizeText(p.name);
      if (key) map.set(key, p);
    }
    return map;
  }, [products]);

  const scoredProducts = useMemo(() => {
    const now = new Date();
    return products
      .map((p) => ({
        ...p,
        liveScore: computeProductScore(p, now),
      }))
      .sort((a, b) => {
        if (b.liveScore !== a.liveScore) return b.liveScore - a.liveScore;
        return (b.purchaseCount || 0) - (a.purchaseCount || 0);
      });
  }, [products]);

  const activeItems = useMemo(() => {
    return items
      .filter((item) => !item.completed)
      .sort((a, b) => {
        const oa = typeof a.order === 'number' ? a.order : Number.MAX_SAFE_INTEGER;
        const ob = typeof b.order === 'number' ? b.order : Number.MAX_SAFE_INTEGER;
        if (oa !== ob) return oa - ob;
        const ta = toDate(a.createdAt)?.getTime() ?? 0;
        const tb = toDate(b.createdAt)?.getTime() ?? 0;
        return tb - ta;
      });
  }, [items]);

  const completedItems = useMemo(() => {
    return items
      .filter((item) => item.completed)
      .sort((a, b) => {
        const ta =
          toDate(a.completedAt)?.getTime() ??
          toDate(a.updatedAt)?.getTime() ??
          0;
        const tb =
          toDate(b.completedAt)?.getTime() ??
          toDate(b.updatedAt)?.getTime() ??
          0;
        return tb - ta;
      });
  }, [items]);

  const activeKeysSet = useMemo(() => {
    const set = new Set();
    for (const item of activeItems) {
      set.add(item.productKey || normalizeText(item.text));
    }
    return set;
  }, [activeItems]);

  const addItem = useCallback(
    async (rawText, options = {}) => {
      if (!user || !db) return null;
      const trimmed = String(rawText || '').trim();
      if (!trimmed) return null;

      const resolved = options.skipCanonical
        ? {
            name: trimmed,
            normalizedKey: normalizeText(trimmed),
            category: null,
            corrected: false,
          }
        : resolveCanonicalInput(trimmed, products);

      const finalName = resolved.name || trimmed;
      const normalizedKey = resolved.normalizedKey || normalizeText(finalName);
      const quantity = Number(options.quantity) > 0 ? Number(options.quantity) : 1;
      const existingProduct = productsByKey.get(normalizedKey);

      const existingActive = activeItems.find(
        (it) => (it.productKey || normalizeText(it.text)) === normalizedKey
      );
      if (existingActive) {
        const nextQty = Math.round(((Number(existingActive.quantity) || 1) + quantity) * 10) / 10;
        await updateDoc(doc(db, 'items', existingActive.id), {
          text: existingActive.text,
          completed: false,
          userId: user.uid,
          quantity: nextQty,
          updatedAt: serverTimestamp(),
        });
        return {
          merged: true,
          corrected: resolved.corrected,
          finalName: existingActive.text,
          id: existingActive.id,
        };
      }

      const detected = detectCategoryAndType(finalName, existingProduct);
      const category = options.category || existingProduct?.category || resolved.category || detected.category;
      const type = category === 'isler' ? 'task' : options.type || detected.type;

      const sameCategoryOrders = activeItems
        .filter((it) => (it.category || 'diger') === category && typeof it.order === 'number')
        .map((it) => it.order);
      const nextOrder =
        sameCategoryOrders.length > 0 ? Math.min(...sameCategoryOrders) - 1000 : 1000;

      // If an already-completed item with the same name exists in `items`, reactivate it cleanly
      const existingCompleted = completedItems.find(
        (it) => (it.productKey || normalizeText(it.text)) === normalizedKey
      );

      let itemId;
      if (existingCompleted) {
        await updateDoc(doc(db, 'items', existingCompleted.id), {
          text: finalName,
          productKey: normalizedKey,
          quantity,
          category,
          type,
          order: nextOrder,
          completed: false,
          userId: user.uid,
          updatedAt: serverTimestamp(),
        });
        itemId = existingCompleted.id;
      } else {
        const created = await addDoc(collection(db, 'items'), {
          text: finalName,
          productKey: normalizedKey,
          quantity,
          category,
          type,
          note: options.note || '',
          order: nextOrder,
          completed: false,
          userId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        itemId = created.id;
      }

      // Ensure product exists in personal catalog so category/name is remembered
      if (!existingProduct) {
        const prodDocId = makeProductDocId(user.uid, normalizedKey);
        await setDoc(
          doc(db, 'products', prodDocId),
          {
            name: finalName,
            normalizedKey,
            category,
            type,
            purchaseCount: 0,
            lastQuantity: quantity,
            lastPurchasedAt: null,
            avgIntervalDays: null,
            score: 1,
            userId: user.uid,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }

      return {
        merged: false,
        corrected: resolved.corrected,
        finalName,
        id: itemId,
      };
    },
    [user, activeItems, completedItems, products, productsByKey]
  );

  const completeItem = useCallback(
    async (item) => {
      if (!user || !db || !item) return null;
      const now = new Date();
      const normalizedKey = item.productKey || normalizeText(item.text);
      const category = item.category || detectCategoryAndType(item.text).category;
      const type = category === 'isler' ? 'task' : item.type || 'market';
      const quantity = Number(item.quantity) > 0 ? Number(item.quantity) : 1;

      await updateDoc(doc(db, 'items', item.id), {
        text: item.text,
        completed: true,
        userId: user.uid,
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const purchaseDoc = await addDoc(collection(db, 'purchases'), {
        text: item.text,
        productKey: normalizedKey,
        quantity,
        category,
        type,
        userId: user.uid,
        purchasedAt: serverTimestamp(),
      });

      const existingProduct = productsByKey.get(normalizedKey);
      const prevCount = existingProduct?.purchaseCount || 0;
      const nextCount = prevCount + 1;
      const nextAvg = computeNextAvgInterval(
        existingProduct?.avgIntervalDays,
        prevCount,
        existingProduct?.lastPurchasedAt,
        now
      );
      const nextScore = computeProductScore(
        {
          purchaseCount: nextCount,
          lastPurchasedAt: now,
          avgIntervalDays: nextAvg,
        },
        now
      );

      const prodDocId = makeProductDocId(user.uid, normalizedKey);
      await setDoc(
        doc(db, 'products', prodDocId),
        {
          name: item.text,
          normalizedKey,
          category,
          type,
          purchaseCount: nextCount,
          lastQuantity: quantity,
          lastPurchasedAt: serverTimestamp(),
          avgIntervalDays: nextAvg,
          score: nextScore,
          userId: user.uid,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      return purchaseDoc.id;
    },
    [user, productsByKey]
  );

  const uncompleteItem = useCallback(
    async (item) => {
      if (!user || !db || !item) return;
      const category = item.category || 'diger';
      const sameCategoryOrders = activeItems
        .filter((it) => (it.category || 'diger') === category && typeof it.order === 'number')
        .map((it) => it.order);
      const nextOrder =
        sameCategoryOrders.length > 0 ? Math.min(...sameCategoryOrders) - 1000 : 1000;

      await updateDoc(doc(db, 'items', item.id), {
        text: item.text,
        completed: false,
        order: nextOrder,
        userId: user.uid,
        updatedAt: serverTimestamp(),
      });
    },
    [user, activeItems]
  );

  const updateItem = useCallback(
    async (item, patch) => {
      if (!user || !db || !item) return;
      const nextText = (patch.text ?? item.text).trim();
      if (!nextText) return;

      const nextCategory = patch.category ?? item.category ?? 'diger';
      const nextType = nextCategory === 'isler' ? 'task' : 'market';
      const nextQuantity =
        patch.quantity !== undefined
          ? Number(patch.quantity) > 0
            ? Number(patch.quantity)
            : 1
          : Number(item.quantity) > 0
            ? Number(item.quantity)
            : 1;
      const nextNote = patch.note !== undefined ? patch.note : item.note || '';
      const nextKey = normalizeText(nextText);

      await updateDoc(doc(db, 'items', item.id), {
        text: nextText,
        productKey: nextKey,
        category: nextCategory,
        type: nextType,
        quantity: nextQuantity,
        note: nextNote,
        completed: Boolean(item.completed),
        userId: user.uid,
        updatedAt: serverTimestamp(),
      });

      // Remember category preference in product catalog
      if (patch.category !== undefined || patch.text !== undefined) {
        const prodDocId = makeProductDocId(user.uid, nextKey);
        await setDoc(
          doc(db, 'products', prodDocId),
          {
            name: nextText,
            normalizedKey: nextKey,
            category: nextCategory,
            type: nextType,
            lastQuantity: nextQuantity,
            userId: user.uid,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    },
    [user]
  );

  const deleteItem = useCallback(
    async (itemId) => {
      if (!user || !db) return;
      await deleteDoc(doc(db, 'items', itemId));
    },
    [user]
  );

  const restoreItem = useCallback(
    async (snapshot) => {
      if (!user || !db || !snapshot) return;
      await addDoc(collection(db, 'items'), {
        text: snapshot.text,
        productKey: snapshot.productKey || normalizeText(snapshot.text),
        quantity: Number(snapshot.quantity) || 1,
        category: snapshot.category || 'diger',
        type: snapshot.type || 'market',
        note: snapshot.note || '',
        order: typeof snapshot.order === 'number' ? snapshot.order : 1000,
        completed: Boolean(snapshot.completed),
        userId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    },
    [user]
  );

  const reorderCategoryItems = useCallback(
    async (orderedItems) => {
      if (!user || !db || !orderedItems.length) return;
      const batch = writeBatch(db);
      orderedItems.forEach((item, index) => {
        batch.update(doc(db, 'items', item.id), {
          text: item.text,
          completed: Boolean(item.completed),
          userId: user.uid,
          order: (index + 1) * 1000,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    },
    [user]
  );

  const updateCategoryOrder = useCallback(
    async (nextOrder) => {
      setCategoryOrder(nextOrder);
      if (!user || !db) return;
      await setDoc(
        doc(db, 'userSettings', user.uid),
        {
          categoryOrder: nextOrder,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    },
    [user]
  );

  const updateProduct = useCallback(
    async (product, patch) => {
      if (!user || !db || !product) return;
      const nextName = (patch.name ?? product.name).trim();
      if (!nextName) return;

      const nextKey = normalizeText(nextName);
      const nextCategory = patch.category ?? product.category ?? 'diger';
      const nextType = nextCategory === 'isler' ? 'task' : 'market';
      const nextQuantity =
        patch.lastQuantity !== undefined
          ? Number(patch.lastQuantity) > 0
            ? Number(patch.lastQuantity)
            : 1
          : Number(product.lastQuantity) || 1;

      const targetDocId = makeProductDocId(user.uid, nextKey);
      const isExistingPersonal = !product.isStarter && product.id;

      // If user renamed an existing personal product to a different key, move it cleanly
      if (isExistingPersonal && product.id !== targetDocId) {
        await setDoc(
          doc(db, 'products', targetDocId),
          {
            name: nextName,
            normalizedKey: nextKey,
            category: nextCategory,
            type: nextType,
            purchaseCount: product.purchaseCount || 0,
            lastQuantity: nextQuantity,
            lastPurchasedAt: product.lastPurchasedAt || null,
            avgIntervalDays: product.avgIntervalDays || null,
            score: product.score || 1,
            userId: user.uid,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        await deleteDoc(doc(db, 'products', product.id));
      } else {
        await setDoc(
          doc(db, 'products', targetDocId),
          {
            name: nextName,
            normalizedKey: nextKey,
            category: nextCategory,
            type: nextType,
            purchaseCount: product.purchaseCount || 0,
            lastQuantity: nextQuantity,
            lastPurchasedAt: product.lastPurchasedAt || null,
            avgIntervalDays: product.avgIntervalDays || null,
            score: product.score || 1,
            userId: user.uid,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    },
    [user]
  );

  const deleteProduct = useCallback(
    async (productId) => {
      if (!user || !db) return;
      await deleteDoc(doc(db, 'products', productId));
    },
    [user]
  );

  const deletePurchase = useCallback(
    async (purchaseId) => {
      if (!user || !db) return;
      await deleteDoc(doc(db, 'purchases', purchaseId));
    },
    [user]
  );

  const clearCompletedItems = useCallback(async () => {
    if (!user || !db || completedItems.length === 0) return;
    const batch = writeBatch(db);
    completedItems.forEach((item) => {
      batch.delete(doc(db, 'items', item.id));
    });
    await batch.commit();
  }, [user, completedItems]);

  const value = {
    items,
    activeItems,
    completedItems,
    products,
    scoredProducts,
    productsByKey,
    purchases,
    activeKeysSet,
    categoryOrder,
    loading,
    error,
    addItem,
    completeItem,
    uncompleteItem,
    updateItem,
    deleteItem,
    restoreItem,
    reorderCategoryItems,
    updateCategoryOrder,
    updateProduct,
    deleteProduct,
    deletePurchase,
    clearCompletedItems,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used within a DataProvider');
  }
  return ctx;
}
